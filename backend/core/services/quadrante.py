import json

from django.core.exceptions import ValidationError
from django.db import DatabaseError, connection, models, transaction
from rest_framework.exceptions import APIException

from core.models import (
    AtribuicaoGrupoCor, CalendarioEncontro, DadosDeclaradosInscricao,
    DadosEsppaInscricao, DiaEncontro, EnderecoPessoa, Encontro,
    EquipeEncontro, GrupoCorEncontro, InscricaoEncontro, PalestranteSessao,
    ResponsavelDeclaradoInscricao, ResponsavelPessoa, RoleEquipeEncontro,
    SessaoFormativa, TelefonePessoa, TrabalhoEncontro, VersaoQuadrante,
)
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
MAX_SNAPSHOT_BYTES = 2 * 1024 * 1024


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


def _limitar(query, nome, maximo):
    if query.count() > maximo:
        raise LimiteQuadrante({'codigo': 'limite_excedido', 'limite': nome, 'maximo': maximo})
    return query


def auditar(encontro, ator, fato, objeto_id, anterior=None, novo=None, justificativa=''):
    registrar_evento_auditoria_encontro(
        encontro=encontro, ator=ator, fato=fato, entidade='versao_quadrante',
        objeto_id=objeto_id, valor_anterior=anterior or {}, valor_novo=novo or {},
        campos_permitidos={'numero', 'schema_version'}, justificativa=justificativa,
    )


def _endereco(dados, pessoa_id):
    campos = ('cep', 'logradouro', 'numero', 'complemento', 'bairro', 'cidade')
    if dados and any(dados[campo] for campo in campos + ('uf',)):
        return {campo: dados[campo] or None for campo in campos + ('uf',)}
    cadastro = EnderecoPessoa.objects.filter(pessoa_id=pessoa_id).values(*campos).first()
    if not cadastro or not any(cadastro.values()):
        return None
    return {**{campo: cadastro[campo] or None for campo in campos}, 'uf': None}


def _contato(inscricao_id, pessoa_id, tipo):
    responsavel = None
    if inscricao_id:
        responsavel = ResponsavelDeclaradoInscricao.objects.filter(inscricao_id=inscricao_id).values('nome_completo', 'parentesco', 'telefone_whatsapp').first()
    if responsavel:
        return {'origem': 'responsavel', 'nome': responsavel['nome_completo'], 'vinculo': responsavel['parentesco'], 'telefone': responsavel['telefone_whatsapp']}
    responsavel = ResponsavelPessoa.objects.filter(pessoa_id=pessoa_id).order_by('-principal', 'id').values('nome', 'parentesco', 'telefone').first()
    if responsavel:
        return {'origem': 'responsavel', 'nome': responsavel['nome'], 'vinculo': responsavel['parentesco'], 'telefone': responsavel['telefone']}
    if tipo == Encontro.Tipo.ESPPA and inscricao_id:
        dados = DadosEsppaInscricao.objects.filter(inscricao_id=inscricao_id).values('estado_civil', 'nome_conjuge', 'telefone_conjuge', 'nome_referencia', 'telefone_referencia', 'relacao_referencia').first()
        if dados:
            if dados['estado_civil'] == DadosEsppaInscricao.EstadoCivil.CASADO and dados['nome_conjuge']:
                return {'origem': 'conjuge', 'nome': dados['nome_conjuge'], 'vinculo': 'Cônjuge', 'telefone': dados['telefone_conjuge'] or None}
            if dados['estado_civil'] != DadosEsppaInscricao.EstadoCivil.CASADO and dados['nome_referencia']:
                rotulos = dict(DadosEsppaInscricao.RelacaoReferencia.choices)
                return {'origem': 'referencia', 'nome': dados['nome_referencia'], 'vinculo': rotulos.get(dados['relacao_referencia']), 'telefone': dados['telefone_referencia'] or None}
    return None


def _snapshot(encontro):
    calendario = CalendarioEncontro.objects.filter(encontro_id=encontro.pk, vigente=True).values_list('id', flat=True).first()
    dias = list(DiaEncontro.objects.filter(calendario_id=calendario).order_by('data').values_list('data', flat=True)) if calendario else []
    if not dias:
        raise ValidationError('Encontro sem calendário vigente ou dias.')
    inicio = dias[0]
    pessoas = _limitar(elegiveis(encontro), 'encontristas', MAX_ENCONTRISTAS).order_by('nome', 'pk').values('id', 'nome', 'data_nascimento', 'email')
    grupos = _limitar(GrupoCorEncontro.objects.filter(encontro=encontro), 'grupos', MAX_GRUPOS).order_by('id').values('id', 'nome', 'cor')
    equipes = _limitar(EquipeEncontro.objects.filter(encontro=encontro), 'equipes', MAX_EQUIPES).order_by('ordem', 'id').values('id', 'nome', 'ordem')
    funcoes = _limitar(RoleEquipeEncontro.objects.filter(equipe_encontro__encontro=encontro), 'funcoes', MAX_FUNCOES).order_by('ordem', 'id').values('id', 'equipe_encontro_id', 'nome', 'ordem', 'eh_coordenacao')
    membros = _limitar(TrabalhoEncontro.objects.filter(encontro=encontro, role_equipe__equipe_encontro__encontro=encontro, status__in=('alocado', 'trabalhou')), 'membros', MAX_MEMBROS).order_by('pessoa__nome', 'pessoa_id').values('role_equipe_id', 'pessoa_id', 'pessoa__nome')
    sessoes = _limitar(SessaoFormativa.objects.filter(encontro=encontro), 'sessoes', MAX_SESSOES).order_by('id').values('id', 'tema_codigo', 'titulo_snapshot', 'tipo_conteudo', 'status')
    palestrantes = _limitar(PalestranteSessao.objects.filter(sessao_formativa__encontro=encontro), 'palestrantes', MAX_PALESTRANTES).order_by('id').values('sessao_formativa_id', 'perfil_alpinista_id', 'perfil_alpinista__pessoa__nome', 'nome_externo', 'status')
    funcoes, membros, palestrantes = list(funcoes), list(membros), list(palestrantes)
    encontristas = []
    for pessoa in pessoas:
        inscricao_id = InscricaoEncontro.objects.filter(encontro=encontro, pessoa_id=pessoa['id'], status='enviada').values_list('id', flat=True).first()
        dados = DadosDeclaradosInscricao.objects.filter(inscricao_id=inscricao_id).values('data_nascimento', 'email', 'telefone_whatsapp', 'cep', 'logradouro', 'numero', 'complemento', 'bairro', 'cidade', 'uf').first() if inscricao_id else None
        nascimento = pessoa['data_nascimento'] or (dados['data_nascimento'] if dados else None)
        telefone = TelefonePessoa.objects.filter(pessoa_id=pessoa['id']).order_by('-whatsapp', 'id').values_list('numero', flat=True).first()
        grupo_id = AtribuicaoGrupoCor.objects.filter(encontro=encontro, pessoa_id=pessoa['id']).values_list('grupo_id', flat=True).first()
        encontristas.append({'pessoa_id': pessoa['id'], 'nome': pessoa['nome'], 'data_nascimento': nascimento.isoformat() if nascimento else None, 'idade': inicio.year - nascimento.year - ((inicio.month, inicio.day) < (nascimento.month, nascimento.day)) if nascimento else None, 'telefone': (dados['telefone_whatsapp'] if dados else None) or telefone or None, 'email': (dados['email'] if dados else None) or pessoa['email'] or None, 'endereco': _endereco(dados, pessoa['id']), 'contato_emergencia': _contato(inscricao_id, pessoa['id'], encontro.tipo), 'grupo_cor_id': grupo_id})
    resultado_equipes = []
    for equipe in equipes:
        resultado_funcoes = []
        for funcao in funcoes:
            if funcao['equipe_encontro_id'] == equipe['id']:
                resultado_funcoes.append({'nome': funcao['nome'], 'ordem': funcao['ordem'], 'eh_coordenacao': funcao['eh_coordenacao'], 'membros': [{'pessoa_id': m['pessoa_id'], 'nome': m['pessoa__nome']} for m in membros if m['role_equipe_id'] == funcao['id']]})
        resultado_equipes.append({'nome': equipe['nome'], 'ordem': equipe['ordem'], 'funcoes': resultado_funcoes})
    resultado_sessoes = [{'tema_codigo': s['tema_codigo'], 'titulo': s['titulo_snapshot'], 'tipo_conteudo': s['tipo_conteudo'], 'status': s['status'], 'palestrantes': [{'nome': p['perfil_alpinista__pessoa__nome'] if p['perfil_alpinista_id'] else p['nome_externo'], 'externo': p['perfil_alpinista_id'] is None, 'status': p['status']} for p in palestrantes if p['sessao_formativa_id'] == s['id']]} for s in sessoes]
    snapshot = {'schema_version': 1, 'encontro': {'id': encontro.pk, 'nome': encontro.encontro, 'tipo': encontro.tipo, 'local': encontro.local, 'data_inicio': inicio.isoformat(), 'dias': [dia.isoformat() for dia in dias]}, 'encontristas': encontristas, 'grupos': list(grupos), 'equipes': resultado_equipes, 'sessoes': resultado_sessoes}
    if len(json.dumps(snapshot, ensure_ascii=False).encode('utf-8')) > MAX_SNAPSHOT_BYTES:
        raise LimiteQuadrante({'codigo': 'limite_excedido', 'limite': 'snapshot_bytes', 'maximo': MAX_SNAPSHOT_BYTES})
    return snapshot


def gerar(encontro, ator, justificativa='', confirmar_remocao_id=None):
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
            versoes = list(VersaoQuadrante.objects.filter(encontro=encontro).order_by('numero'))
            antiga = versoes[0] if len(versoes) == 2 else None
            if (antiga and confirmar_remocao_id != antiga.pk) or (not antiga and confirmar_remocao_id is not None):
                detalhe = {'codigo': 'confirmacao_remocao'}
                if antiga:
                    detalhe['versao_a_remover'] = {'id': antiga.pk, 'numero': antiga.numero, 'gerado_em': antiga.gerado_em.isoformat()}
                raise ConflitoQuadrante(detalhe)
            snapshot = _snapshot(encontro)
            numero = versoes[-1].numero + 1 if versoes else 1
            if antiga:
                auditar(encontro, ator, 'quadrante.versao_removida', antiga.pk, {'numero': antiga.numero, 'schema_version': antiga.schema_version}, justificativa=justificativa)
                models.QuerySet.delete(VersaoQuadrante.objects.filter(pk=antiga.pk))
            versao = VersaoQuadrante.objects.create(encontro=encontro, numero=numero, gerado_por=ator, schema_version=1, snapshot=snapshot, justificativa=justificativa)
            auditar(encontro, ator, 'quadrante.versao_gerada', versao.pk, novo={'numero': numero, 'schema_version': 1}, justificativa=justificativa)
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
