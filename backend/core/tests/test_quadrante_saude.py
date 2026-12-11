from unittest.mock import patch

from cryptography.fernet import Fernet
from django.apps import apps
from django.contrib.auth.models import AnonymousUser, Group, User
from django.core.exceptions import ValidationError
from django.test import override_settings

from core.models import (
    ConviteEncontro, DadosCuidadoInscricao, EventoAuditoriaEncontro,
    InscricaoEncontro, Pessoa, VersaoQuadrante, VersaoQuadranteSaude,
)
from core.permissions import pode_acessar_saude_quadrante
from core.services import quadrante, quadrante_saude
from core.tests.base import AuthenticatedAPITestCase
from core.tests.factories import make_encontro_canonico
from core.tests.test_quadrante_versoes import preparar_calendario


class QuadranteSaudeTests(AuthenticatedAPITestCase):
    def setUp(self):
        super().setUp()
        self.user.groups.add(Group.objects.get_or_create(name='Fichas')[0])
        self.encontro = make_encontro_canonico()
        preparar_calendario(self.encontro)
        self.url = '/api/quadrante-versoes/'

    def gerar(self, **dados):
        return self.client.post(self.url, {'encontro_id': self.encontro.pk, **dados}, format='json')

    def pessoa(self, nome, elegivel=True, inscrita=True):
        pessoa = Pessoa.objects.create(nome=nome)
        if elegivel:
            ConviteEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, finalidade='participar', status='confirmado')
        inscricao = None
        if inscrita:
            inscricao = InscricaoEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, origem='publica', status='enviada')
        return pessoa, inscricao

    def test_conteudo_protegido_e_fontes(self):
        pessoa, inscricao = self.pessoa('Encontrista')
        valores = {campo: 'MARCADOR_' + campo + '_' + 'x' * 400 for campo in quadrante_saude.CAMPOS}
        valores.update(possui_alergias='sim', possui_restricoes_intolerancias=None, usa_medicamentos='nao', neurodivergencia_apoio='prefere_nao_informar')
        DadosCuidadoInscricao.objects.create(inscricao=inscricao, observacoes='MARCADOR_EXCLUIDO', **valores)
        apps.get_model('core', 'DadosSaudePessoa').objects.create(pessoa=pessoa, alergias='MARCADOR_CADASTRO')
        outra, outra_inscricao = self.pessoa('Não encontrista', elegivel=False)
        DadosCuidadoInscricao.objects.create(inscricao=outra_inscricao, alergias='MARCADOR_OUTRO')
        self.pessoa('Sem inscrição', inscrita=False)
        self.pessoa('Sem cuidado')
        resposta = self.gerar()
        self.assertEqual(resposta.status_code, 201)
        versao = VersaoQuadrante.objects.get(pk=resposta.json()['id'])
        conteudo = quadrante_saude.ler(versao)
        self.assertEqual(conteudo, {'versao_formato': 1, 'encontristas': {str(pessoa.pk): valores}})
        token = bytes(versao.saude.conteudo)
        self.assertNotIn(b'MARCADOR_', token)
        detalhe = self.client.get(f'{self.url}{versao.pk}/')
        lista = self.client.get(self.url, {'encontro': self.encontro.pk})
        eventos = list(EventoAuditoriaEncontro.objects.filter(fato__startswith='quadrante.').values())
        for saida in (versao.snapshot, detalhe.json(), lista.json(), eventos):
            self.assertNotIn('MARCADOR_', str(saida))

    def test_imutabilidade_retencao_e_versao_anterior(self):
        primeira = self.gerar().json()['id']
        versao = VersaoQuadrante.objects.get(pk=primeira)
        registro = versao.saude
        self.assertEqual(quadrante_saude.ler(versao), {'versao_formato': 1, 'encontristas': {}})
        with self.assertRaises(ValidationError):
            registro.save()
        with self.assertRaises(ValidationError):
            VersaoQuadranteSaude.objects.filter(pk=registro.pk).update(conteudo=b'x')
        with self.assertRaises(ValidationError):
            registro.delete()
        with self.assertRaises(ValidationError):
            VersaoQuadranteSaude.objects.filter(pk=registro.pk).delete()
        self.assertEqual(self.gerar().status_code, 201)
        self.assertEqual(self.gerar(confirmar_remocao_id=primeira).status_code, 201)
        self.assertFalse(VersaoQuadranteSaude.objects.filter(pk=registro.pk).exists())
        antiga = VersaoQuadrante.objects.create(encontro=self.encontro, numero=99, gerado_por=self.user, schema_version=2, snapshot={})
        self.assertIsNone(quadrante_saude.ler(antiga))

    def test_chaves_invalidas_sem_efeito_e_leitura_controlada(self):
        primeira = self.gerar().json()['id']
        self.assertEqual(self.gerar().status_code, 201)
        versao = VersaoQuadrante.objects.get(pk=primeira)
        antes = list(VersaoQuadrante.objects.values_list('pk', flat=True))
        eventos = EventoAuditoriaEncontro.objects.count()
        for chave in ('', 'invalida'):
            with self.subTest(chave=chave), override_settings(SIA_QUADRANTE_SAUDE_KEY=chave):
                with patch.object(quadrante, '_snapshot') as snapshot:
                    resposta = self.gerar(confirmar_remocao_id=primeira)
                snapshot.assert_not_called()
                self.assertEqual(resposta.status_code, 409)
                self.assertEqual(resposta.json()['codigo'], 'saude_indisponivel')
                self.assertEqual(list(VersaoQuadrante.objects.values_list('pk', flat=True)), antes)
                self.assertEqual(EventoAuditoriaEncontro.objects.count(), eventos)
                with self.assertRaises(quadrante_saude.SaudeIndisponivel) as erro:
                    quadrante_saude.ler(versao)
                self.assertTrue(erro.exception.__suppress_context__)

    def test_chave_diferente_permite_geracao_e_retencao(self):
        primeira = self.gerar().json()['id']
        segunda = self.gerar().json()['id']
        with override_settings(SIA_QUADRANTE_SAUDE_KEY=Fernet.generate_key().decode()):
            resposta = self.gerar(confirmar_remocao_id=primeira)
            self.assertEqual(resposta.status_code, 201)
            self.assertFalse(VersaoQuadrante.objects.filter(pk=primeira).exists())
            self.assertTrue(VersaoQuadrante.objects.filter(pk=resposta.json()['id']).exists())
            versao_restante = VersaoQuadrante.objects.get(pk=segunda)
            with self.assertRaises(quadrante_saude.SaudeIndisponivel) as erro:
                quadrante_saude.ler(versao_restante)
            self.assertTrue(erro.exception.__suppress_context__)

    def test_token_corrompido_e_limite(self):
        primeira = self.gerar().json()['id']
        versao = VersaoQuadrante.objects.get(pk=primeira)
        with patch.object(quadrante_saude.VersaoQuadranteSaude.objects, 'filter') as consulta:
            consulta.return_value.first.return_value.conteudo = b'token-invalido'
            with self.assertRaises(quadrante_saude.SaudeIndisponivel):
                quadrante_saude.ler(versao)
        antes = EventoAuditoriaEncontro.objects.count()
        pessoa, inscricao = self.pessoa('Limite')
        DadosCuidadoInscricao.objects.create(inscricao=inscricao, alergias='x' * (quadrante_saude.MAX_SAUDE_BYTES + 1))
        resposta = self.gerar()
        self.assertEqual(resposta.status_code, 400)
        self.assertEqual(resposta.json()['limite'], 'saude_bytes')
        self.assertEqual(resposta.json()['maximo'], quadrante_saude.MAX_SAUDE_BYTES)
        self.assertEqual(VersaoQuadrante.objects.count(), 1)
        self.assertEqual(EventoAuditoriaEncontro.objects.count(), antes)

    def test_grupo_e_matriz_permissoes(self):
        grupo = Group.objects.get(name='Saúde do Quadrante')
        self.assertFalse(pode_acessar_saude_quadrante(AnonymousUser()))
        for papel in ('Fichas', 'Diretoria', 'Formação'):
            usuario = User.objects.create_user(username=papel)
            usuario.groups.add(Group.objects.get_or_create(name=papel)[0])
            self.assertFalse(pode_acessar_saude_quadrante(usuario))
            usuario.groups.add(grupo)
            self.assertEqual(pode_acessar_saude_quadrante(usuario), papel != 'Formação')
            usuario.is_active = False
            self.assertFalse(pode_acessar_saude_quadrante(usuario))
        suporte = User.objects.create_user(username='suporte')
        suporte.groups.add(Group.objects.get_or_create(name='Suporte')[0])
        self.assertTrue(pode_acessar_saude_quadrante(suporte))
        superuser = User.objects.create_superuser(username='super', password='ficticia')
        self.assertTrue(pode_acessar_saude_quadrante(superuser))
        superuser.is_active = False
        self.assertFalse(pode_acessar_saude_quadrante(superuser))
