from datetime import date, time
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.db import connection, models, transaction
from django.db.migrations.executor import MigrationExecutor
from django.db.models.deletion import ProtectedError
from django.test import Client, TestCase, TransactionTestCase
from rest_framework.test import APIClient

from core.models import (
    Alpinista, AtendimentoPreEncontro, AtribuicaoGrupoCor, ConviteEncontro,
    CoordenacaoGrupo, DadosSaudePessoa, EntregaMaterial, Frequencia, Grupo,
    GrupoCorEncontro, Inscricao, InscricaoEncontro, ItemPropostaVioleiros,
    LogSistema, Material, Palestra, PalestranteSessao, ParticipacaoEncontro,
    ParticipacaoEvento, PerfilAlpinista, Pessoa, PreEncontro,
    PreSelecaoEncontrista, PropostaVioleiros, SessaoFormativa, TelefonePessoa,
    TrabalhoEncontro, VinculoEncontroLegado, VinculoGrupo,
)
from core.roles import SiaRole
from core.services.protecao_alpinista import MENSAGEM
from core.tests.factories import make_alpinista, make_encontro, make_evento, make_funcao


class ProtecaoAlpinistaTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_superuser('tecnico', 'tecnico@example.test', 'teste')
        self.client = APIClient()
        self.client.force_authenticate(self.user)
        self.admin = Client()
        self.admin.force_login(self.user)

    def criar_historico(self, tipo, alpinista):
        pessoa = alpinista.pessoa
        encontro = make_encontro()
        if tipo == 'legado':
            return VinculoEncontroLegado.objects.create(alpinista=alpinista, encontro=encontro, funcao=make_funcao())
        if tipo == 'evento':
            return ParticipacaoEvento.objects.create(alpinista=alpinista, evento=make_evento())
        if tipo == 'palestra':
            return Palestra.objects.create(alpinista=alpinista, encontro=encontro, titulo='Palestra')
        if tipo == 'inscricao':
            return Inscricao.objects.create(pessoa=pessoa, tipo=Inscricao.Tipo.ESCALADA)
        if tipo == 'inscricao_encontro':
            return InscricaoEncontro.objects.create(pessoa=pessoa, encontro=encontro, origem='publica')
        if tipo in ('convite', 'trabalho'):
            convite = ConviteEncontro.objects.create(pessoa=pessoa, encontro=encontro, finalidade='trabalhar')
            if tipo == 'convite':
                return convite
            return TrabalhoEncontro.objects.create(pessoa=pessoa, encontro=encontro, convite=convite)
        if tipo == 'participacao':
            return ParticipacaoEncontro.objects.create(pessoa=pessoa, encontro=encontro, resultado='faltou', tipo_encontro=encontro.tipo)
        if tipo in ('atendimento', 'preselecao'):
            pre = PreEncontro.objects.create(encontro=encontro, data=date(2030, 1, 1), horario=time(14), local='Local')
            if tipo == 'atendimento':
                return AtendimentoPreEncontro.objects.create(pre_encontro=pre, pessoa=pessoa, registrado_por=self.user)
            atendimento = AtendimentoPreEncontro.objects.create(pre_encontro=pre, nome_informado='Pessoa', data_nascimento_informada=date(2000, 1, 1), telefone_informado='6100000000', registrado_por=self.user)
            return PreSelecaoEncontrista.objects.create(encontro=encontro, origem_tipo='pessoa', atendimento_origem=atendimento, pessoa_resolvida=pessoa, registrada_por=self.user)
        if tipo == 'atribuicao':
            grupo_cor = GrupoCorEncontro.objects.create(encontro=encontro, nome='Azul', cor='#0000FF')
            return AtribuicaoGrupoCor.objects.create(encontro=encontro, grupo=grupo_cor, pessoa=pessoa)
        perfil = PerfilAlpinista.objects.create(pessoa=pessoa)
        if tipo in ('vinculo_grupo', 'coordenacao'):
            grupo = Grupo.objects.create(nome='Grupo fictício')
            if tipo == 'vinculo_grupo':
                return VinculoGrupo.objects.create(perfil_alpinista=perfil, grupo=grupo, inicio=date(2030, 1, 1))
            return CoordenacaoGrupo.objects.create(perfil_alpinista=perfil, grupo=grupo, tipo='jovem', inicio=date(2030, 1, 1))
        if tipo == 'frequencia':
            return Frequencia.objects.create(perfil_alpinista=perfil, data=date(2030, 1, 1), registrada_por=self.user)
        if tipo == 'palestrante':
            sessao = SessaoFormativa.objects.create(encontro=encontro, tema_codigo='tema', tipo_conteudo='palestra', titulo_snapshot='Tema')
            return PalestranteSessao.objects.create(perfil_alpinista=perfil, sessao_formativa=sessao)
        if tipo == 'item_proposta':
            proposta = PropostaVioleiros.objects.create(encontro=encontro)
            return ItemPropostaVioleiros.objects.create(proposta=proposta, perfil_alpinista=perfil, papel_sugerido='integrante', posicao=1)
        raise AssertionError(f'Tipo desconhecido: {tipo}')

    def test_relacoes_diretas_e_canonica_preservadas(self):
        tipos = ('legado', 'evento', 'palestra', 'inscricao', 'inscricao_encontro', 'convite', 'preselecao', 'participacao', 'trabalho', 'atendimento', 'atribuicao', 'vinculo_grupo', 'coordenacao', 'frequencia', 'palestrante', 'item_proposta')
        for tipo in tipos:
            with self.subTest(tipo=tipo):
                pessoa = Pessoa.objects.create(nome='Pessoa fictícia')
                alpinista = make_alpinista(pessoa=pessoa)
                historico = self.criar_historico(tipo, alpinista)
                livre = make_alpinista()
                for excluir in (lambda: alpinista.delete(), lambda: Alpinista.objects.filter(pk__in=[alpinista.pk, livre.pk]).delete()):
                    with self.assertRaises(ProtectedError), transaction.atomic():
                        excluir()
                    self.assertTrue(type(historico).objects.filter(pk=historico.pk).exists())
                    self.assertTrue(Alpinista.objects.filter(pk=livre.pk).exists())
                resposta = self.client.delete(f'/api/alpinistas/{alpinista.pk}/')
                self.assertEqual(resposta.status_code, 400)
                self.assertEqual(resposta.json(), {'alpinista': [MENSAGEM]})
                self.assertTrue(type(historico).objects.filter(pk=historico.pk).exists())
                self.assertTrue(Alpinista.objects.filter(pk=alpinista.pk).exists())
                url = f'/admin/core/alpinista/{alpinista.pk}/delete/'
                resposta = self.admin.post(url, {'post': 'yes'})
                self.assertEqual(resposta.status_code, 200)
                self.assertTrue(resposta.context['protected'])
                self.assertTrue(type(historico).objects.filter(pk=historico.pk).exists())
                self.assertTrue(Alpinista.objects.filter(pk=alpinista.pk).exists())
                resposta = self.admin.post('/admin/core/alpinista/', {
                    'action': 'delete_selected', '_selected_action': [str(alpinista.pk), str(livre.pk)], 'post': 'yes',
                })
                self.assertEqual(resposta.status_code, 200)
                self.assertTrue(resposta.context['protected'])
                self.assertTrue(type(historico).objects.filter(pk=historico.pk).exists())
                self.assertTrue(Alpinista.objects.filter(pk=alpinista.pk).exists())
                self.assertTrue(Alpinista.objects.filter(pk=livre.pk).exists())

    def test_entrega_material_recusada_pela_api(self):
        alpinista = make_alpinista()
        material = Material.objects.create(nome='Material fictício')
        entrega = EntregaMaterial.objects.create(alpinista=alpinista, material=material, quantidade=1)
        resposta = self.client.delete(f'/api/alpinistas/{alpinista.pk}/')
        self.assertEqual(resposta.status_code, 400)
        self.assertEqual(resposta.json(), {'alpinista': [MENSAGEM]})
        self.assertTrue(EntregaMaterial.objects.filter(pk=entrega.pk).exists())
        self.assertTrue(Alpinista.objects.filter(pk=alpinista.pk).exists())

    def test_telefone_e_saude_nao_bloqueiam(self):
        pessoa = Pessoa.objects.create(nome='Pessoa fictícia')
        telefone = TelefonePessoa.objects.create(pessoa=pessoa, numero='6100000000')
        saude = DadosSaudePessoa.objects.create(pessoa=pessoa, alergias='Informação fictícia')
        alpinista = make_alpinista(pessoa=pessoa)
        pk = alpinista.pk
        resposta = self.client.delete(f'/api/alpinistas/{pk}/')
        self.assertEqual(resposta.status_code, 204)
        self.assertFalse(Alpinista.objects.filter(pk=pk).exists())
        self.assertTrue(TelefonePessoa.objects.filter(pk=telefone.pk).exists())
        self.assertTrue(DadosSaudePessoa.objects.filter(pk=saude.pk).exists())

    def test_permissoes_em_cadastro_com_historico(self):
        pessoa = Pessoa.objects.create(nome='Pessoa fictícia')
        alpinista = make_alpinista(pessoa=pessoa)
        historico = Inscricao.objects.create(pessoa=pessoa, tipo=Inscricao.Tipo.ESCALADA)
        url = f'/api/alpinistas/{alpinista.pk}/'
        cliente = APIClient()
        self.assertEqual(cliente.delete(url).status_code, 401)
        usuario = get_user_model().objects.create_user('leitura')
        grupo, _ = Group.objects.get_or_create(name=SiaRole.MME.value)
        usuario.groups.add(grupo)
        cliente.force_authenticate(usuario)
        self.assertEqual(cliente.delete(url).status_code, 403)
        self.assertTrue(Alpinista.objects.filter(pk=alpinista.pk).exists())
        self.assertTrue(Inscricao.objects.filter(pk=historico.pk).exists())

    def test_exclusao_com_auditoria(self):
        alpinista = make_alpinista()
        pk = alpinista.pk
        resposta = self.client.delete(f'/api/alpinistas/{pk}/')
        self.assertEqual(resposta.status_code, 204)
        self.assertFalse(Alpinista.objects.filter(pk=pk).exists())
        self.assertTrue(LogSistema.objects.filter(modulo='Alpinista', acao='DELETE', descricao__contains=f'ID {pk} ').exists())

    def test_falha_de_auditoria_reverte(self):
        alpinista = make_alpinista()
        with patch('core.views.LogSistema.objects.create', side_effect=RuntimeError('falha')):
            with self.assertRaises(RuntimeError):
                self.client.delete(f'/api/alpinistas/{alpinista.pk}/')
        self.assertTrue(Alpinista.objects.filter(pk=alpinista.pk).exists())


class ProtecaoAlpinistaMigrationTests(TransactionTestCase):
    def test_migration_ida_volta_e_restauracao(self):
        anterior = ('core', '0058_quadrante_saude')
        atual = ('core', '0059_protege_historico_alpinista')
        campos = ('VinculoEncontroLegado', 'ParticipacaoEvento', 'Palestra')

        def conferir(target, on_delete):
            executor = MigrationExecutor(connection)
            executor.migrate([target])
            estado = executor.loader.project_state([target]).apps
            for nome in campos:
                self.assertIs(estado.get_model('core', nome)._meta.get_field('alpinista').remote_field.on_delete, on_delete)

        try:
            conferir(atual, models.PROTECT)
            conferir(anterior, models.CASCADE)
            conferir(atual, models.PROTECT)
        finally:
            executor = MigrationExecutor(connection)
            executor.migrate(executor.loader.graph.leaf_nodes())
