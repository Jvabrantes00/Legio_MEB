import hashlib
import json

from django.core.exceptions import ValidationError
from django.db import DatabaseError, connection, models, transaction
from django.db.models import OuterRef, Subquery
from rest_framework.exceptions import APIException

from core.models import (
    AtribuicaoGrupoCor, CalendarioEncontro, DadosDeclaradosInscricao,
    DadosEsppaInscricao, DiaEncontro, EnderecoPessoa, Encontro,
    EquipeEncontro, GrupoCorEncontro, InscricaoEncontro, PalestranteSessao,
    ResponsavelDeclaradoInscricao, ResponsavelPessoa, RoleEquipeEncontro,
    Pessoa, SessaoFormativa, TelefonePessoa, TrabalhoEncontro, VersaoQuadrante,
    VersaoQuadrantePdf,
)
from core.services import quadrante_pdf
from core.roles import SiaRole, user_has_role
from core.services.auditoria_encontros import registrar_evento_auditoria_encontro
from core.services.grupos_cores import elegiveis
from core.services.modelo_equipes import exigir_canonico

MAX_ENCONTRISTAS = 500
MAX_GRUPOS = 50
MAX_EQUIPES = 100
MAX_FUNCOES = 500
MAX_MEMBROS = 1000
MAX_SESSOES = 100
MAX_PALESTRANTES = 500
MAX_DIAS = 10
MAX_SNAPSHOT_BYTES = 2 * 1024 * 1024
MAX_PDF_BYTES = 10 * 1024 * 1024


class ConflitoQuadrante(APIException):
    status_code = 409
    default_code = 'conflito_quadrante'

    def __init__(self, detail):
        self.detail = detail


class LimiteQuadrante(APIException):
    status_code = 400
    default_code = 'limite_excedido'

    def __init__(self, detail):
        self.detail = detail


class PdfIndisponivel(APIException):
    status_code = 503

    def __init__(self):
        self.detail = {'codigo': 'pdf_indisponivel'}


def verificar_pdf(conteudo):
    if len(conteudo) > MAX_PDF_BYTES:
        raise LimiteQuadrante({'codigo': 'limite_excedido', 'limite': 'pdf_bytes', 'maximo': MAX_PDF_BYTES})
    return conteudo


def _limitar(query, nome, maximo):
    if query.count() > maximo:
        raise LimiteQuadrante({'codigo': 'limite_excedido', 'limite': nome, 'maximo': maximo})
    return query


def auditar(encontro, ator, fato, objeto_id, anterior=None, novo=None, justificativa=''):
    registrar_evento_auditoria_encontro(
        encontro=encontro, ator=ator, fato=fato, entidade='versao_quadrante',
        objeto_id=objeto_id, valor_anterior=anterior or {}, valor_novo=novo or {},
        campos_permitidos={'numero', 'schema_version', 'formato'} | ({'motivo'} if fato == 'quadrante.pdf_saude_baixado' else set()), justificativa=justificativa,
    )


def _endereco(dados, cadastro):
    campos = ('cep', 'logradouro', 'numero', 'complemento', 'bairro', 'cidade')
    if dados and any(dados[campo] for campo in campos + ('uf',)):
        return {campo: dados[campo] or None for campo in campos + ('uf',)}
    if not cadastro or not any(cadastro[campo] for campo in campos + ('estado',)):
        return None
    return {**{campo: cadastro[campo] or None for campo in campos}, 'uf': cadastro['estado'] or None}


def _contato(declarado, responsavel, dados):
    if declarado:
        return {'origem': 'responsavel', 'nome': declarado['nome_completo'], 'vinculo': declarado['parentesco'], 'telefone': declarado['telefone_whatsapp']}
    if responsavel:
        return {'origem': 'responsavel', 'nome': responsavel['nome'], 'vinculo': responsavel['parentesco'], 'telefone': responsavel['telefone']}
    if dados:
        if dados['estado_civil'] == DadosEsppaInscricao.EstadoCivil.CASADO and dados['nome_conjuge']:
            return {'origem': 'conjuge', 'nome': dados['nome_conjuge'], 'vinculo': 'Cônjuge', 'telefone': dados['telefone_conjuge'] or None}
        if dados['estado_civil'] != DadosEsppaInscricao.EstadoCivil.CASADO and dados['nome_referencia']:
            rotulos = dict(DadosEsppaInscricao.RelacaoReferencia.choices)
            return {'origem': 'referencia', 'nome': dados['nome_referencia'], 'vinculo': rotulos.get(dados['relacao_referencia']), 'telefone': dados['telefone_referencia'] or None}
    return None


def _snapshot(encontro):
    calendario = CalendarioEncontro.objects.filter(encontro_id=encontro.pk, vigente=True).values_list('id', flat=True).first()
    dias = list(_limitar(DiaEncontro.objects.filter(calendario_id=calendario), 'dias', MAX_DIAS).order_by('data').values_list('data', flat=True)) if calendario else []
    if not dias:
        raise ValidationError('Encontro sem calendário vigente ou dias.')
    inicio = dias[0]
    pessoas = _limitar(elegiveis(encontro), 'encontristas', MAX_ENCONTRISTAS).order_by('nome', 'pk').values('id', 'nome', 'data_nascimento', 'email', 'apelido')
    grupos = _limitar(GrupoCorEncontro.objects.filter(encontro=encontro), 'grupos', MAX_GRUPOS).order_by('id').values('id', 'nome', 'cor')
    equipes = _limitar(EquipeEncontro.objects.filter(encontro=encontro), 'equipes', MAX_EQUIPES).order_by('ordem', 'id').values('id', 'nome', 'ordem')
    funcoes = _limitar(RoleEquipeEncontro.objects.filter(equipe_encontro__encontro=encontro), 'funcoes', MAX_FUNCOES).order_by('ordem', 'id').values('id', 'equipe_encontro_id', 'nome', 'ordem', 'eh_coordenacao')
    membros = _limitar(TrabalhoEncontro.objects.filter(encontro=encontro, role_equipe__equipe_encontro__encontro=encontro, status__in=('alocado', 'trabalhou')), 'membros', MAX_MEMBROS).order_by('pessoa__nome', 'pessoa_id').values('role_equipe_id', 'pessoa_id', 'pessoa__nome')
    sessoes = _limitar(SessaoFormativa.objects.filter(encontro=encontro), 'sessoes', MAX_SESSOES).order_by('id').values('id', 'tema_codigo', 'titulo_snapshot', 'tipo_conteudo', 'status')
    palestrantes = _limitar(PalestranteSessao.objects.filter(sessao_formativa__encontro=encontro), 'palestrantes', MAX_PALESTRANTES).order_by('id').values('sessao_formativa_id', 'perfil_alpinista_id', 'perfil_alpinista__pessoa_id', 'perfil_alpinista__pessoa__nome', 'nome_externo', 'status')
    funcoes, membros, palestrantes = list(funcoes), list(membros), list(palestrantes)
    pessoas = list(pessoas)
    ids = {p['id'] for p in pessoas} | {m['pessoa_id'] for m in membros} | {p['perfil_alpinista__pessoa_id'] for p in palestrantes if p['perfil_alpinista_id']}
    telefone = TelefonePessoa.objects.filter(pessoa_id=OuterRef('pk')).order_by('-whatsapp', 'id')
    responsavel = ResponsavelPessoa.objects.filter(pessoa_id=OuterRef('pk')).order_by('-principal', 'id')
    inscricao = InscricaoEncontro.objects.filter(encontro=encontro, pessoa_id=OuterRef('pk'), status='enviada').order_by('pk')
    cadastros = {p['id']: p for p in Pessoa.objects.filter(pk__in=ids).annotate(
        telefone_escolhido=Subquery(telefone.values('numero')[:1]),
        responsavel_id=Subquery(responsavel.values('id')[:1]),
        inscricao_escolhida=Subquery(inscricao.values('id')[:1]),
    ).values('id', 'nome', 'apelido', 'data_nascimento', 'email', 'telefone_escolhido', 'responsavel_id', 'inscricao_escolhida')}
    enderecos = {e['pessoa_id']: e for e in EnderecoPessoa.objects.filter(pessoa_id__in=ids).values('pessoa_id', 'cep', 'logradouro', 'numero', 'complemento', 'bairro', 'cidade', 'estado')}
    responsaveis = {r['id']: r for r in ResponsavelPessoa.objects.filter(pk__in=[p['responsavel_id'] for p in cadastros.values() if p['responsavel_id']]).values('id', 'nome', 'parentesco', 'telefone')}
    inscricao_ids = [cadastros[p['id']]['inscricao_escolhida'] for p in pessoas if cadastros[p['id']]['inscricao_escolhida']]
    declarados = {d['inscricao_id']: d for d in DadosDeclaradosInscricao.objects.filter(inscricao_id__in=inscricao_ids).values('inscricao_id', 'data_nascimento', 'email', 'telefone_whatsapp', 'cep', 'logradouro', 'numero', 'complemento', 'bairro', 'cidade', 'uf')}
    declarados_responsaveis = {r['inscricao_id']: r for r in ResponsavelDeclaradoInscricao.objects.filter(inscricao_id__in=inscricao_ids).values('inscricao_id', 'nome_completo', 'parentesco', 'telefone_whatsapp')}
    esppas = {e['inscricao_id']: e for e in DadosEsppaInscricao.objects.filter(inscricao_id__in=inscricao_ids).values('inscricao_id', 'estado_civil', 'nome_conjuge', 'telefone_conjuge', 'nome_referencia', 'telefone_referencia', 'relacao_referencia')} if encontro.tipo == Encontro.Tipo.ESPPA else {}
    atribuicoes = {a['pessoa_id']: a['grupo_id'] for a in AtribuicaoGrupoCor.objects.filter(encontro=encontro, pessoa_id__in=[p['id'] for p in pessoas]).values('pessoa_id', 'grupo_id')}

    encontristas = []
    for pessoa in pessoas:
        cadastro = cadastros[pessoa['id']]
        dados = declarados.get(cadastro['inscricao_escolhida'])
        nascimento = pessoa['data_nascimento'] or (dados['data_nascimento'] if dados else None)
        endereco = _endereco(dados, enderecos.get(pessoa['id']))
        contato = _contato(declarados_responsaveis.get(cadastro['inscricao_escolhida']), responsaveis.get(cadastro['responsavel_id']), esppas.get(cadastro['inscricao_escolhida']))
        encontristas.append({'pessoa_id': pessoa['id'], 'nome': pessoa['nome'], 'apelido': pessoa['apelido'] or None, 'data_nascimento': nascimento.isoformat() if nascimento else None, 'idade': inicio.year - nascimento.year - ((inicio.month, inicio.day) < (nascimento.month, nascimento.day)) if nascimento else None, 'telefone': (dados['telefone_whatsapp'] if dados else None) or cadastro['telefone_escolhido'] or None, 'email': (dados['email'] if dados else None) or pessoa['email'] or None, 'endereco': endereco, 'contato_emergencia': contato, 'grupo_cor_id': atribuicoes.get(pessoa['id'])})
    resultado_equipes = []
    for equipe in equipes:
        resultado_funcoes = []
        for funcao in funcoes:
            if funcao['equipe_encontro_id'] == equipe['id']:
                resultado_funcoes.append({'nome': funcao['nome'], 'ordem': funcao['ordem'], 'eh_coordenacao': funcao['eh_coordenacao'], 'membros': [{'pessoa_id': m['pessoa_id'], 'nome': m['pessoa__nome']} for m in membros if m['role_equipe_id'] == funcao['id']]})
        resultado_equipes.append({'nome': equipe['nome'], 'ordem': equipe['ordem'], 'funcoes': resultado_funcoes})
    resultado_sessoes = [{'tema_codigo': s['tema_codigo'], 'titulo': s['titulo_snapshot'], 'tipo_conteudo': s['tipo_conteudo'], 'status': s['status'], 'palestrantes': [{'pessoa_id': p['perfil_alpinista__pessoa_id'], 'nome': p['perfil_alpinista__pessoa__nome'] if p['perfil_alpinista_id'] else p['nome_externo'], 'externo': p['perfil_alpinista_id'] is None, 'status': p['status']} for p in palestrantes if p['sessao_formativa_id'] == s['id']]} for s in sessoes]
    ids_equipe = {m['pessoa_id'] for m in membros} | {p['perfil_alpinista__pessoa_id'] for p in palestrantes if p['perfil_alpinista_id']}
    resultado_pessoas = []
    for pessoa_id in sorted(ids_equipe):
        p = cadastros[pessoa_id]
        nascimento = p['data_nascimento']
        resultado_pessoas.append({'pessoa_id': pessoa_id, 'nome': p['nome'], 'apelido': p['apelido'] or None, 'data_nascimento': nascimento.isoformat() if nascimento else None, 'idade': inicio.year - nascimento.year - ((inicio.month, inicio.day) < (nascimento.month, nascimento.day)) if nascimento else None, 'telefone': p['telefone_escolhido'] or None, 'email': p['email'] or None, 'endereco': _endereco(None, enderecos.get(pessoa_id))})
    snapshot = {'schema_version': 2, 'encontro': {'id': encontro.pk, 'nome': encontro.encontro, 'tipo': encontro.tipo, 'local': encontro.local, 'data_inicio': inicio.isoformat(), 'dias': [dia.isoformat() for dia in dias]}, 'encontristas': encontristas, 'pessoas': resultado_pessoas, 'grupos': list(grupos), 'equipes': resultado_equipes, 'sessoes': resultado_sessoes}
    if len(json.dumps(snapshot, ensure_ascii=False).encode('utf-8')) > MAX_SNAPSHOT_BYTES:
        raise LimiteQuadrante({'codigo': 'limite_excedido', 'limite': 'snapshot_bytes', 'maximo': MAX_SNAPSHOT_BYTES})
    return snapshot


def gerar(encontro, ator, justificativa='', confirmar_remocao_id=None):
    from core.services import quadrante_saude

    try:
        fernet = quadrante_saude.chave()
    except quadrante_saude.SaudeIndisponivel:
        raise ConflitoQuadrante({'codigo': 'saude_indisponivel', 'detail': 'Dados de saúde indisponíveis.'}) from None
    justificativa = justificativa.strip()
    if len(justificativa) > 500 or (not user_has_role(ator, SiaRole.FICHAS) and not justificativa):
        raise ValidationError('Justificativa obrigatória ou inválida.')
    ja_em_transacao = connection.in_atomic_block
    try:
        with transaction.atomic():
            if connection.vendor == 'postgresql':
                with connection.cursor() as cursor:
                    if not ja_em_transacao:
                        cursor.execute('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ')
                    cursor.execute('LOCK TABLE core_versaoquadrante IN EXCLUSIVE MODE NOWAIT')
            encontro = Encontro.objects.get(pk=encontro.pk)
            exigir_canonico(encontro)
            if encontro.tipo not in (Encontro.Tipo.ESCALADA, Encontro.Tipo.ESPPA) or encontro.status not in (Encontro.Status.AGENDADO, Encontro.Status.EM_PREPARACAO, Encontro.Status.EM_ANDAMENTO, Encontro.Status.FINALIZADO):
                raise ValidationError('Tipo ou status de Encontro inválido.')
            versoes = list(VersaoQuadrante.objects.filter(encontro=encontro).order_by('numero')[:3])
            if len(versoes) > 2:
                raise ConflitoQuadrante({'codigo': 'retencao_inconsistente'})
            antiga = versoes[0] if len(versoes) == 2 else None
            if (antiga and confirmar_remocao_id != antiga.pk) or (not antiga and confirmar_remocao_id is not None):
                detalhe = {'codigo': 'confirmacao_remocao'}
                if antiga:
                    detalhe['versao_a_remover'] = {'id': antiga.pk, 'numero': antiga.numero, 'gerado_em': antiga.gerado_em.isoformat()}
                raise ConflitoQuadrante(detalhe)
            snapshot = _snapshot(encontro)
            saude = quadrante_saude.cifrar(quadrante_saude.coletar(encontro, snapshot), fernet)
            numero = versoes[-1].numero + 1 if versoes else 1
            versao = VersaoQuadrante.objects.create(encontro=encontro, numero=numero, gerado_por=ator, schema_version=2, snapshot=snapshot, justificativa=justificativa)
            quadrante_saude.VersaoQuadranteSaude.objects.create(versao=versao, conteudo=saude)
            try:
                pdf = quadrante_pdf.renderizar_pdf(snapshot, 'resumido', numero=numero, gerado_em=versao.gerado_em)
            except Exception:
                raise PdfIndisponivel() from None
            verificar_pdf(pdf)
            if antiga:
                auditar(encontro, ator, 'quadrante.versao_removida', antiga.pk, {'numero': antiga.numero, 'schema_version': antiga.schema_version}, justificativa=justificativa)
                models.QuerySet.delete(VersaoQuadrante.objects.filter(pk=antiga.pk))
            VersaoQuadrantePdf.objects.create(versao=versao, template_version=quadrante_pdf.TEMPLATE_VERSION, resumido=pdf, sha256=hashlib.sha256(pdf).hexdigest(), tamanho=len(pdf))
            auditar(encontro, ator, 'quadrante.versao_gerada', versao.pk, novo={'numero': numero, 'schema_version': 2}, justificativa=justificativa)
            return versao
    except DatabaseError as error:
        causa = error.__cause__
        codigo = getattr(causa, 'pgcode', None) or getattr(causa, 'sqlstate', None)
        diagnostico = getattr(causa, 'diag', None)
        restricao = getattr(diagnostico, 'constraint_name', None)
        if connection.vendor == 'postgresql' and (
            codigo in ('55P03', '40001', '40P01')
            or (codigo == '23505' and restricao == 'quadrante_versao_unica')
        ):
            raise ConflitoQuadrante({'codigo': 'conflito_concorrencia'}) from error
        raise
