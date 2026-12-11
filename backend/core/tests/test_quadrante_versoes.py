from concurrent.futures import ThreadPoolExecutor
from contextlib import nullcontext
from datetime import date
from threading import Barrier
from types import SimpleNamespace
from unittest import skipUnless
from unittest.mock import patch

from django.apps import apps
from django.contrib.auth.models import Group, User
from django.core.exceptions import ValidationError
from django.db import DatabaseError, close_old_connections, connection
from django.test import SimpleTestCase, TransactionTestCase
from django.test.utils import CaptureQueriesContext
from django.utils import timezone

from core.models import (
    AtribuicaoGrupoCor, CalendarioEncontro, ConviteEncontro,
    DadosDeclaradosInscricao, DadosEsppaInscricao, DiaEncontro, EnderecoPessoa,
    Encontro, EquipeEncontro, EventoAuditoriaEncontro, GrupoCorEncontro, InscricaoEncontro,
    PalestranteSessao, PerfilAlpinista, RoleEquipeEncontro, SessaoFormativa,
    TemplateEquipeEncontro, TemplateRoleEquipe, TrabalhoEncontro,
    ParticipacaoEncontro, Pessoa, ResponsavelDeclaradoInscricao,
    ResponsavelPessoa, TelefonePessoa, VersaoQuadrante,
)
from core.roles import SiaRole
from core.services import quadrante
from core.tests.base import AuthenticatedAPITestCase
from core.tests.factories import make_encontro_canonico


def preparar_calendario(encontro):
    calendario = CalendarioEncontro.objects.create(encontro=encontro, versao=1)
    DiaEncontro.objects.create(calendario=calendario, ordem=1, data=date(2030, 1, 1))
    return calendario


class QuadranteErrosBancoTests(SimpleTestCase):
    def _executar_com_erro(self, erro):
        with patch.object(quadrante, 'user_has_role', return_value=True), \
             patch.object(quadrante.transaction, 'atomic', return_value=nullcontext()), \
             patch.object(quadrante, 'connection') as conexao, \
             patch.object(quadrante, 'Encontro') as encontro_model:
            conexao.vendor = 'postgresql'
            conexao.in_atomic_block = True
            encontro_model.objects.get.side_effect = erro
            quadrante.gerar(SimpleNamespace(pk=1), object())

    def test_conflitos_de_concorrencia_viram_409(self):
        for codigo, restricao in (('55P03', None), ('40001', None), ('40P01', None), ('23505', 'quadrante_versao_unica')):
            with self.subTest(codigo=codigo):
                causa = Exception()
                causa.pgcode = codigo
                causa.diag = SimpleNamespace(constraint_name=restricao)
                erro = DatabaseError('falha simulada')
                erro.__cause__ = causa
                with self.assertRaises(quadrante.ConflitoQuadrante) as capturado:
                    self._executar_com_erro(erro)
                self.assertEqual(capturado.exception.detail, {'codigo': 'conflito_concorrencia'})

    def test_outros_erros_de_banco_sao_propagados(self):
        for codigo, restricao in (('42P01', None), ('23505', 'outra_restricao'), (None, None)):
            with self.subTest(codigo=codigo, restricao=restricao):
                causa = Exception()
                causa.pgcode = codigo
                causa.diag = SimpleNamespace(constraint_name=restricao)
                erro = DatabaseError('falha simulada')
                erro.__cause__ = causa
                with self.assertRaises(DatabaseError) as capturado:
                    self._executar_com_erro(erro)
                self.assertIs(capturado.exception, erro)


class QuadranteVersoesTests(AuthenticatedAPITestCase):
    def setUp(self):
        super().setUp()
        self.user.groups.add(Group.objects.get_or_create(name='Fichas')[0])
        self.encontro = make_encontro_canonico()
        preparar_calendario(self.encontro)
        self.url = '/api/quadrante-versoes/'

    def gerar(self, **extra):
        return self.client.post(self.url, {'encontro_id': self.encontro.pk, **extra}, format='json')

    def pessoa_elegivel(self, nome='Pessoa', **campos):
        pessoa = Pessoa.objects.create(nome=nome, **campos)
        ConviteEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, finalidade='participar', status='confirmado')
        return pessoa

    def inscricao(self, pessoa):
        return InscricaoEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, origem='publica')

    def declarados(self, inscricao, **campos):
        valores = {'inscricao': inscricao, 'nome_completo': 'Nome declarado', 'data_nascimento': date(2000, 1, 1), 'email': 'declarado@example.test', 'telefone_whatsapp': '999', 'cep': '70000-000', 'logradouro': 'Rua', 'numero': '1', 'bairro': 'Centro', 'cidade': 'Cidade', 'uf': 'DF', 'como_conheceu': 'indicacao'}
        valores.update(campos)
        return DadosDeclaradosInscricao.objects.create(**valores)

    def test_snapshot_dados_retencao_e_auditoria(self):
        pessoa = self.pessoa_elegivel(nome='Nome cadastrado', cpf='52998224725')
        apps.get_model('core', 'DadosSaudePessoa').objects.create(pessoa=pessoa, alergias='MARCADOR_SAUDE')
        inscricao = self.inscricao(pessoa)
        self.declarados(inscricao)
        ResponsavelDeclaradoInscricao.objects.create(inscricao=inscricao, nome_completo='Responsável', parentesco='Mãe', telefone_whatsapp='123')
        grupo = GrupoCorEncontro.objects.create(encontro=self.encontro, nome='Azul', cor='#0000FF')
        AtribuicaoGrupoCor.objects.create(encontro=self.encontro, pessoa=pessoa, grupo=grupo)
        excluida = self.pessoa_elegivel('Ausente')
        ParticipacaoEncontro.objects.create(encontro=self.encontro, pessoa=excluida, resultado='faltou', tipo_encontro=self.encontro.tipo)
        with CaptureQueriesContext(connection) as consultas:
            quadrante._snapshot(self.encontro)
        sql = ' '.join(item['sql'].lower() for item in consultas.captured_queries)
        self.assertNotIn('dadossaudepessoa', sql)
        self.assertNotIn('dadoscuidadoinscricao', sql)
        self.assertNotIn('"cpf"', sql)
        primeira = self.gerar(justificativa=' motivo ')
        self.assertEqual(primeira.status_code, 201)
        self.assertEqual(primeira['Cache-Control'], 'no-store')
        self.assertNotIn('justificativa', primeira.json())
        pk = primeira.json()['id']
        detalhe = self.client.get(f'{self.url}{pk}/')
        self.assertEqual(detalhe.status_code, 200)
        snap = detalhe.json()['snapshot']
        self.assertEqual(snap['schema_version'], 2)
        self.assertIsNone(snap['encontristas'][0]['apelido'])
        self.assertEqual(snap['encontristas'][0]['nome'], 'Nome cadastrado')
        self.assertEqual(snap['encontristas'][0]['idade'], 30)
        self.assertEqual(snap['encontristas'][0]['telefone'], '999')
        self.assertEqual(snap['encontristas'][0]['endereco']['uf'], 'DF')
        self.assertEqual(snap['encontristas'][0]['contato_emergencia']['origem'], 'responsavel')
        self.assertEqual(snap['encontristas'][0]['grupo_cor_id'], grupo.pk)
        self.assertEqual(len(snap['encontristas']), 1)
        self.assertNotIn('52998224725', str(snap))
        self.assertNotIn('MARCADOR_SAUDE', str(snap))
        self.assertNotIn('cpf', str(snap).lower())
        pessoa.nome = 'Nome alterado'
        pessoa.save(update_fields=['nome'])
        self.assertEqual(self.client.get(f'{self.url}{pk}/').json()['snapshot'], snap)
        versao = VersaoQuadrante.objects.get(pk=pk)
        with self.assertRaises(ValidationError):
            versao.save()
        with self.assertRaises(ValidationError):
            VersaoQuadrante.objects.filter(pk=pk).update(numero=9)
        self.assertEqual(self.gerar().status_code, 201)
        recusa = self.gerar()
        self.assertEqual(recusa.status_code, 409)
        self.assertEqual(recusa.json()['versao_a_remover']['id'], pk)
        self.assertEqual(self.gerar(confirmar_remocao_id=pk + 1000).status_code, 409)
        self.assertEqual(self.gerar(confirmar_remocao_id=pk, justificativa='retenção').status_code, 201)
        self.assertEqual(list(VersaoQuadrante.objects.order_by('numero').values_list('numero', flat=True)), [2, 3])
        eventos = EventoAuditoriaEncontro.objects.filter(fato__startswith='quadrante.')
        self.assertTrue(eventos.filter(fato='quadrante.versao_removida').exists())
        self.assertEqual(eventos.get(fato='quadrante.versao_removida').justificativa, 'retenção')
        for evento in eventos:
            self.assertNotIn('Nome cadastrado', str(evento.valor_novo) + str(evento.valor_anterior))
            self.assertNotIn('52998224725', str(evento.valor_novo) + str(evento.valor_anterior))
        self.assertEqual(EventoAuditoriaEncontro.objects.get(fato='quadrante.versao_gerada', objeto_id=str(pk)).justificativa, 'motivo')

    def test_reservas_e_contatos_esppa(self):
        self.encontro.tipo = 'Esppa'
        self.encontro.save(update_fields=['tipo'])
        pessoa = self.pessoa_elegivel('Pessoa ESPPA', email='cadastro@example.test')
        TelefonePessoa.objects.create(pessoa=pessoa, numero='1')
        TelefonePessoa.objects.create(pessoa=pessoa, numero='2', whatsapp=True)
        EnderecoPessoa.objects.create(pessoa=pessoa, logradouro='Cadastro')
        inscricao = self.inscricao(pessoa)
        declarados = self.declarados(inscricao, email='declarado@example.test', telefone_whatsapp='', cep='', logradouro='', numero='', bairro='', cidade='', uf='')
        esppa = DadosEsppaInscricao.objects.create(inscricao=inscricao, estado_civil='casado', nome_conjuge='Cônjuge', telefone_conjuge='3')
        resposta = self.gerar()
        contato = self.client.get(f"{self.url}{resposta.json()['id']}/").json()['snapshot']['encontristas'][0]
        self.assertEqual((contato['telefone'], contato['email'], contato['endereco']['uf']), ('2', 'declarado@example.test', None))
        self.assertEqual(contato['endereco']['logradouro'], 'Cadastro')
        self.assertEqual(contato['contato_emergencia']['origem'], 'conjuge')
        declarados.email = ''
        declarados.telefone_whatsapp = '999'
        declarados.save(update_fields=['email', 'telefone_whatsapp'])
        esppa.estado_civil, esppa.nome_referencia, esppa.relacao_referencia = 'solteiro', 'Amigo', 'amigo'
        esppa.save()
        resposta = self.gerar()
        contato = self.client.get(f"{self.url}{resposta.json()['id']}/").json()['snapshot']['encontristas'][0]
        self.assertEqual((contato['telefone'], contato['email']), ('999', 'cadastro@example.test'))
        self.assertEqual((contato['contato_emergencia']['origem'], contato['contato_emergencia']['vinculo']), ('referencia', 'Amigo(a)'))
        responsavel = ResponsavelPessoa.objects.create(pessoa=pessoa, nome='Principal', principal=True)
        self.assertEqual(quadrante._snapshot(self.encontro)['encontristas'][0]['contato_emergencia']['nome'], 'Principal')
        responsavel.delete()
        esppa.delete()
        self.assertIsNone(quadrante._snapshot(self.encontro)['encontristas'][0]['contato_emergencia'])

    def test_limites_sem_efeitos(self):
        self.pessoa_elegivel()
        with patch.object(quadrante, 'MAX_ENCONTRISTAS', 0):
            resposta = self.gerar()
        self.assertEqual(resposta.status_code, 400)
        self.assertEqual(resposta.json(), {'codigo': 'limite_excedido', 'limite': 'encontristas', 'maximo': 0})
        self.assertFalse(VersaoQuadrante.objects.exists())
        self.assertFalse(EventoAuditoriaEncontro.objects.filter(fato__startswith='quadrante.').exists())

    def test_limites_das_colecoes(self):
        grupo = GrupoCorEncontro.objects.create(encontro=self.encontro, nome='Grupo', cor='#123456')
        template = TemplateEquipeEncontro.objects.create(tipo_encontro='Escalada', codigo='equipe', nome='Equipe')
        modelo_funcao = TemplateRoleEquipe.objects.create(template_equipe=template, codigo='funcao', nome='Função')
        equipe = EquipeEncontro.objects.create(encontro=self.encontro, template_origem=template, codigo='equipe', nome='Equipe')
        funcao = RoleEquipeEncontro.objects.create(equipe_encontro=equipe, template_origem=modelo_funcao, codigo='funcao', nome='Função')
        pessoa = Pessoa.objects.create(nome='Trabalhador')
        convite = ConviteEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, finalidade='trabalhar', status='confirmado')
        TrabalhoEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, convite=convite, role_equipe=funcao, status='alocado')
        sessao = SessaoFormativa.objects.create(encontro=self.encontro, tema_codigo='tema', titulo_snapshot='Tema', tipo_conteudo='palestra')
        PalestranteSessao.objects.create(sessao_formativa=sessao, nome_externo='Palestrante')
        for constante, nome in (('MAX_GRUPOS', 'grupos'), ('MAX_EQUIPES', 'equipes'), ('MAX_FUNCOES', 'funcoes'), ('MAX_MEMBROS', 'membros'), ('MAX_SESSOES', 'sessoes'), ('MAX_PALESTRANTES', 'palestrantes')):
            with self.subTest(limite=nome), patch.object(quadrante, constante, 0):
                resposta = self.gerar()
            self.assertEqual(resposta.json(), {'codigo': 'limite_excedido', 'limite': nome, 'maximo': 0})
        self.assertFalse(VersaoQuadrante.objects.exists())
        self.assertFalse(EventoAuditoriaEncontro.objects.filter(fato__startswith='quadrante.').exists())
        with patch.object(quadrante, 'MAX_SNAPSHOT_BYTES', 1):
            resposta = self.gerar()
        self.assertEqual(resposta.status_code, 400)
        self.assertEqual(resposta.json()['limite'], 'snapshot_bytes')
        self.assertFalse(VersaoQuadrante.objects.exists())
        self.assertFalse(EventoAuditoriaEncontro.objects.filter(fato__startswith='quadrante.').exists())

    def test_equipes_sessoes_e_estados(self):
        template = TemplateEquipeEncontro.objects.create(tipo_encontro='Escalada', codigo='equipe', nome='Equipe')
        template_role = TemplateRoleEquipe.objects.create(template_equipe=template, codigo='coord', nome='Coordenação')
        equipe = EquipeEncontro.objects.create(encontro=self.encontro, template_origem=template, codigo='equipe', nome='Equipe')
        funcao = RoleEquipeEncontro.objects.create(equipe_encontro=equipe, template_origem=template_role, codigo='coord', nome='Coordenação', eh_coordenacao=True)
        for situacao in ('alocado', 'trabalhou', 'faltou', 'retirado'):
            pessoa = Pessoa.objects.create(nome=situacao)
            convite = ConviteEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, finalidade='trabalhar', status='confirmado')
            TrabalhoEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, convite=convite, role_equipe=funcao, status=situacao, resultado_registrado_em=timezone.now() if situacao in ('trabalhou', 'faltou') else None)
        sessao = SessaoFormativa.objects.create(encontro=self.encontro, tema_codigo='tema', titulo_snapshot='Tema', tipo_conteudo='palestra', status='cancelada')
        perfil = PerfilAlpinista.objects.create(pessoa=Pessoa.objects.create(nome='Interno'))
        PalestranteSessao.objects.create(sessao_formativa=sessao, perfil_alpinista=perfil)
        PalestranteSessao.objects.create(sessao_formativa=sessao, nome_externo='Externo')
        resposta = self.gerar()
        self.assertEqual(resposta.status_code, 201)
        snap = self.client.get(f"{self.url}{resposta.json()['id']}/").json()['snapshot']
        self.assertTrue(snap['equipes'][0]['funcoes'][0]['eh_coordenacao'])
        self.assertEqual([m['nome'] for m in snap['equipes'][0]['funcoes'][0]['membros']], ['alocado', 'trabalhou'])
        self.assertEqual(snap['sessoes'][0]['status'], 'cancelada')
        self.assertEqual([(p['nome'], p['externo']) for p in snap['sessoes'][0]['palestrantes']], [('Interno', False), ('Externo', True)])
        palestrantes = snap['sessoes'][0]['palestrantes']
        self.assertEqual(palestrantes[0]['pessoa_id'], perfil.pessoa_id)
        self.assertIsNone(palestrantes[1]['pessoa_id'])
        self.assertEqual({p['pessoa_id'] for p in snap['pessoas']}, {perfil.pessoa_id, *[m['pessoa_id'] for m in snap['equipes'][0]['funcoes'][0]['membros']]})

    def test_justificativa_e_permissoes_de_escrita(self):
        for nome, superuser in (('Suporte', False), ('superuser', True)):
            usuario = User.objects.create_user(username='escrita_' + nome, is_superuser=superuser)
            if not superuser:
                usuario.groups.add(Group.objects.get_or_create(name=nome)[0])
            self.client.force_authenticate(user=usuario)
            self.assertEqual(self.gerar().status_code, 400)
            self.assertEqual(self.gerar(justificativa='auditoria').status_code, 201)
        diretoria = User.objects.create_user(username='diretoria_leitura')
        diretoria.groups.add(Group.objects.get_or_create(name='Diretoria')[0])
        self.client.force_authenticate(user=diretoria)
        self.assertEqual(self.client.get(self.url, {'encontro': self.encontro.pk}).status_code, 200)
        self.assertEqual(self.gerar().status_code, 403)
        coordenacao = User.objects.create_user(username='coordenacao_geral')
        coordenacao.groups.add(Group.objects.get_or_create(name='Coordenação Geral')[0])
        self.client.force_authenticate(user=coordenacao)
        self.assertEqual(self.client.get(self.url, {'encontro': self.encontro.pk}).status_code, 403)
        self.assertEqual(self.gerar().status_code, 403)

    def test_papeis_e_metodos(self):
        for papel in SiaRole:
            usuario = User.objects.create_user(username='teste_' + papel.name)
            usuario.groups.add(Group.objects.get_or_create(name=papel.value)[0])
            self.client.force_authenticate(user=usuario)
            resposta = self.client.get(self.url, {'encontro': self.encontro.pk})
            self.assertEqual(resposta.status_code, 200 if papel in (SiaRole.FICHAS, SiaRole.SUPORTE, SiaRole.DIRETORIA) else 403)
            self.assertEqual(resposta['Cache-Control'], 'no-store')
        self.assertTrue(EventoAuditoriaEncontro.objects.filter(fato='quadrante.acesso_negado').exists())
        self.client.force_authenticate(user=self.user)
        pk = self.gerar().json()['id']
        for metodo in ('put', 'patch', 'delete'):
            self.assertEqual(getattr(self.client, metodo)(f'{self.url}{pk}/').status_code, 405)
        self.client.force_authenticate(user=None)
        self.assertEqual(self.client.get(self.url, {'encontro': self.encontro.pk}).status_code, 401)

    def test_tipo_status_legado_e_calendario(self):
        for tipo in ('AVC', 'Acampamento'):
            self.encontro.tipo = tipo
            self.encontro.save(update_fields=['tipo'])
            self.assertEqual(self.gerar().status_code, 400)
        self.encontro.tipo, self.encontro.status = 'Escalada', 'cancelado'
        self.encontro.save(update_fields=['tipo', 'status'])
        self.assertEqual(self.gerar().status_code, 400)
        self.encontro.modelo_equipes = 'LEGADO'
        self.encontro.save(update_fields=['modelo_equipes'])
        self.assertEqual(self.gerar().status_code, 409)
        self.encontro.modelo_equipes, self.encontro.status = 'CANONICO', 'agendado'
        self.encontro.save(update_fields=['modelo_equipes', 'status'])
        CalendarioEncontro.objects.filter(encontro=self.encontro).update(vigente=False)
        self.assertEqual(self.gerar().status_code, 400)

    def test_elegibilidade_e_status_de_geracao(self):
        confirmada = self.pessoa_elegivel('Confirmada')
        ausente = self.pessoa_elegivel('Desistente')
        ParticipacaoEncontro.objects.create(encontro=self.encontro, pessoa=ausente, resultado='desistiu', tipo_encontro=self.encontro.tipo)
        concluida = Pessoa.objects.create(nome='Concluída')
        ParticipacaoEncontro.objects.create(encontro=self.encontro, pessoa=concluida, resultado='concluiu', tipo_encontro=self.encontro.tipo)
        Pessoa.objects.create(nome='Sem convite')
        for situacao in ('agendado', 'em_preparacao', 'em_andamento', 'finalizado'):
            self.encontro.status = situacao
            self.encontro.save(update_fields=['status'])
            with self.subTest(status=situacao):
                ids = list(VersaoQuadrante.objects.order_by('numero').values_list('id', flat=True))
                resposta = self.gerar(**({'confirmar_remocao_id': ids[0]} if len(ids) == 2 else {}))
                self.assertEqual(resposta.status_code, 201)
                dados = self.client.get(f"{self.url}{resposta.json()['id']}/").json()['snapshot']
                self.assertEqual({p['pessoa_id'] for p in dados['encontristas']}, {confirmada.pk, concluida.pk})
        for situacao in ('em_agendamento', 'adiado', 'cancelado'):
            self.encontro.status = situacao
            self.encontro.save(update_fields=['status'])
            with self.subTest(status=situacao):
                self.assertEqual(self.gerar().status_code, 400)

    def test_contrato_e_consulta_em_outro_status(self):
        self.assertEqual(self.gerar(confirmar_remocao_id=1).status_code, 409)
        self.assertEqual(self.gerar(extra='não permitido').status_code, 400)
        resposta = self.gerar()
        pk = resposta.json()['id']
        self.encontro.status = 'cancelado'
        self.encontro.save(update_fields=['status'])
        lista = self.client.get(self.url, {'encontro': self.encontro.pk})
        self.assertEqual(lista.status_code, 200)
        self.assertNotIn('snapshot', lista.json()[0])
        self.assertEqual(self.client.get(f'{self.url}{pk}/').status_code, 200)
        self.assertEqual(self.client.get(f'{self.url}999999/').status_code, 404)


@skipUnless(connection.vendor == 'postgresql', 'Exige PostgreSQL')
class QuadranteConcorrenciaTests(TransactionTestCase):
    def test_duas_geracoes_com_mesma_confirmacao(self):
        encontro = make_encontro_canonico()
        preparar_calendario(encontro)
        usuario = User.objects.create_user(username='concorrencia')
        usuario.groups.add(Group.objects.get_or_create(name='Fichas')[0])
        primeira = quadrante.gerar(encontro, usuario)
        quadrante.gerar(encontro, usuario)
        barreira = Barrier(2, timeout=10)

        def gerar_concorrente():
            close_old_connections()
            try:
                barreira.wait()
                try:
                    return quadrante.gerar(encontro, usuario, confirmar_remocao_id=primeira.pk).numero
                except quadrante.ConflitoQuadrante:
                    return 'conflito'
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=2) as executor:
            futuros = [executor.submit(gerar_concorrente) for _ in range(2)]
            resultados = [futuro.result(timeout=30) for futuro in futuros]
        self.assertCountEqual(resultados, [3, 'conflito'])
        self.assertEqual(list(VersaoQuadrante.objects.order_by('numero').values_list('numero', flat=True)), [2, 3])
