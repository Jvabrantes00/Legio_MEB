from datetime import date, datetime, timedelta, timezone
from unittest.mock import patch

from django.contrib.auth.models import Group, User
from django.core.exceptions import ValidationError
from django.db import models
from django.test import SimpleTestCase

from core.models import (
    ConviteEncontro, DiaEncontro, EnderecoPessoa, EventoAuditoriaEncontro,
    Pessoa, TelefonePessoa, VersaoQuadrante, VersaoQuadrantePdf,
)
from core.services import quadrante, quadrante_pdf
from core.tests.base import AuthenticatedAPITestCase
from core.tests.factories import make_encontro_canonico
from core.models import CalendarioEncontro


def snapshot():
    pessoa = {'pessoa_id': 1, 'nome': '<script>Nome</script>', 'apelido': 'Apelido',
              'data_nascimento': '2000-01-01', 'idade': 30, 'telefone': 'TEL_MARCADOR',
              'email': 'EMAIL_MARCADOR', 'endereco': {'logradouro': 'RUA_MARCADOR'},
              'contato_emergencia': {'nome': 'EMERGENCIA_MARCADOR', 'telefone': '123', 'vinculo': 'Mãe'},
              'grupo_cor_id': 1}
    return {'schema_version': 2, 'encontro': {'id': 1, 'nome': 'Encontro', 'dias': ['2029-12-31', '2030-01-01']},
            'pessoas': [{k: v for k, v in pessoa.items() if k not in ('contato_emergencia', 'grupo_cor_id')}],
            'encontristas': [pessoa], 'grupos': [{'id': 1, 'nome': 'Azul', 'cor': 'red; color:red'}],
            'equipes': [{'nome': 'Equipe', 'ordem': 1, 'funcoes': [{'nome': 'Função', 'ordem': 1, 'eh_coordenacao': True, 'membros': [{'pessoa_id': 1}]}]}],
            'sessoes': [{'titulo': 'Tema', 'status': 'planejada', 'palestrantes': [{'pessoa_id': 1, 'nome': pessoa['nome'], 'externo': False, 'status': 'previsto'}]}]}


class QuadrantePdfHtmlTests(SimpleTestCase):
    def html(self, formato):
        return quadrante_pdf.renderizar_html(snapshot(), formato, numero=1, gerado_em=datetime(2030, 1, 1, tzinfo=timezone.utc), logo_data_uri='data:logo')

    def test_privacidade_escape_ordem_e_cor(self):
        resumido = self.html('resumido')
        for marcador in ('TEL_MARCADOR', 'EMAIL_MARCADOR', 'RUA_MARCADOR', 'EMERGENCIA_MARCADOR', 'Aniversário:', 'Contato de emergência:'):
            self.assertNotIn(marcador, resumido)
        self.assertNotIn('<script>Nome</script>', resumido)
        self.assertIn('&lt;script&gt;', resumido)
        self.assertIn('#D3D3D3', resumido)
        self.assertLess(resumido.index('Equipe – Função'), resumido.index('Palestra Tema'))
        self.assertLess(resumido.index('Palestra Tema'), resumido.index('AZUL'))
        detalhado = self.html('detalhado')
        for marcador in ('TEL_MARCADOR', 'EMAIL_MARCADOR', 'RUA_MARCADOR', 'EMERGENCIA_MARCADOR', 'Aniversário:', 'CONFIDENCIAL – Este documento não contém dados de saúde'):
            self.assertIn(marcador, detalhado)
        self.assertIn('31 de Dezembro de 2029 e 1 de Janeiro de 2030', detalhado)

    def test_palestrante_externo_sem_dados_adicionais(self):
        dados = snapshot()
        dados['sessoes'][0]['palestrantes'] = [{'pessoa_id': None, 'nome': 'Externo Fictício', 'externo': True, 'status': 'previsto'}]
        dados['equipes'] = []
        dados['encontristas'] = []
        for formato in ('resumido', 'detalhado'):
            html = quadrante_pdf.renderizar_html(dados, formato, numero=1, gerado_em=datetime(2030, 1, 1, tzinfo=timezone.utc), logo_data_uri='data:logo')
            self.assertIn('Externo Fictício', html)
            self.assertIn('Previsto – externo', html)
            for texto in ('idade não informada', 'Endereço:', 'Telefone:', 'E-mail:', 'Aniversário:'):
                self.assertNotIn(texto, html)

    def test_fetcher_e_pdf(self):
        fetcher = quadrante_pdf._LogoFetcher('data:logo')
        for url in ('file:///etc/passwd', 'http://example.test/a'):
            with self.assertRaises(ValueError):
                fetcher(url)
        pdf = quadrante_pdf.renderizar_pdf(snapshot(), 'resumido', numero=1, gerado_em=datetime(2030, 1, 1, tzinfo=timezone.utc))
        self.assertTrue(pdf.startswith(b'%PDF'))


class QuadrantePdfApiTests(AuthenticatedAPITestCase):
    def setUp(self):
        super().setUp()
        self.user.groups.add(Group.objects.get_or_create(name='Fichas')[0])
        self.encontro = make_encontro_canonico()
        calendario = CalendarioEncontro.objects.create(encontro=self.encontro, versao=1)
        DiaEncontro.objects.create(calendario=calendario, ordem=1, data=date(2030, 1, 1))
        self.url = '/api/quadrante-versoes/'
        self.render = patch.object(quadrante.quadrante_pdf, 'renderizar_pdf', return_value=b'%PDF-ficticio')
        self.render.start()
        self.addCleanup(self.render.stop)

    def gerar(self, **extra):
        return self.client.post(self.url, {'encontro_id': self.encontro.pk, **extra}, format='json')

    def test_pdf_download_autorizacao_integridade_e_auditoria(self):
        pk = self.gerar().json()['id']
        url = f'{self.url}{pk}/pdf/resumido/'
        resposta = self.client.get(url)
        self.assertEqual(resposta.content, b'%PDF-ficticio')
        self.assertEqual(resposta['Content-Type'], 'application/pdf')
        self.assertEqual(resposta['Cache-Control'], 'no-store, private')
        self.assertEqual(resposta['X-Content-Type-Options'], 'nosniff')
        self.assertIn(f'quadrante-{self.encontro.pk}-v1-resumido.pdf', resposta['Content-Disposition'])
        evento = EventoAuditoriaEncontro.objects.get(fato='quadrante.pdf_baixado')
        self.assertEqual(evento.valor_novo, {'numero': 1, 'schema_version': 2, 'formato': 'resumido'})
        self.assertEqual(self.client.get(f'{self.url}{pk}/pdf/detalhado/').status_code, 200)
        with patch.object(quadrante, 'auditar', side_effect=RuntimeError('privado')):
            falha = self.client.get(url)
        self.assertEqual(falha.status_code, 503)
        self.assertNotIn('privado', str(falha.content))
        models.QuerySet.update(VersaoQuadrantePdf.objects.filter(versao_id=pk), sha256='0' * 64)
        self.assertEqual(self.client.get(url).status_code, 503)
        for papel in ('Diretoria', 'Suporte', 'Coordenação Geral'):
            usuario = User.objects.create_user(username=papel)
            usuario.groups.add(Group.objects.get_or_create(name=papel)[0])
            self.client.force_authenticate(user=usuario)
            resultado = self.client.get(f'{self.url}{pk}/pdf/detalhado/')
            self.assertEqual(resultado.status_code, 403 if papel == 'Coordenação Geral' else 200)
        superuser = User.objects.create_user(username='bypass', is_superuser=True)
        self.client.force_authenticate(user=superuser)
        self.assertEqual(self.client.get(f'{self.url}{pk}/pdf/detalhado/').status_code, 200)
        self.client.force_authenticate(user=None)
        self.assertEqual(self.client.get(url).status_code, 401)

    def test_versao_antiga_limites_e_imutabilidade(self):
        antiga = VersaoQuadrante.objects.create(encontro=self.encontro, numero=1, gerado_por=self.user, schema_version=1, snapshot={})
        for formato in ('resumido', 'detalhado'):
            resposta = self.client.get(f'{self.url}{antiga.pk}/pdf/{formato}/')
            self.assertEqual((resposta.status_code, resposta.json()['codigo']), (409, 'versao_sem_pdf'))
        pk = self.gerar().json()['id']
        pdf = VersaoQuadrantePdf.objects.get(versao_id=pk)
        for operacao in (lambda: pdf.save(), lambda: pdf.delete(), lambda: VersaoQuadrantePdf.objects.filter(pk=pdf.pk).delete(), lambda: VersaoQuadrantePdf.objects.filter(pk=pdf.pk).update(tamanho=1), lambda: VersaoQuadrantePdf.objects.filter(pk=pdf.pk).bulk_update([pdf], ['tamanho'])):
            with self.assertRaises(ValidationError):
                operacao()
        with patch.object(quadrante, 'MAX_PDF_BYTES', 2):
            resposta = self.client.get(f'{self.url}{pk}/pdf/detalhado/')
        self.assertEqual((resposta.status_code, resposta.json()['limite']), (400, 'pdf_bytes'))
        self.assertFalse(EventoAuditoriaEncontro.objects.filter(fato='quadrante.pdf_baixado').exists())
        self.assertEqual(self.gerar(confirmar_remocao_id=antiga.pk).status_code, 201)
        self.assertEqual(self.gerar(confirmar_remocao_id=pk).status_code, 201)
        self.assertFalse(VersaoQuadrantePdf.objects.filter(pk=pdf.pk).exists())

    def test_falha_render_reverte_retencao(self):
        with patch.object(quadrante.quadrante_pdf, 'renderizar_pdf', side_effect=RuntimeError('privado')):
            self.assertEqual(self.gerar().status_code, 503)
        self.assertFalse(VersaoQuadrante.objects.exists())
        primeira = self.gerar().json()['id']
        self.gerar()
        antes = EventoAuditoriaEncontro.objects.count()
        with patch.object(quadrante.quadrante_pdf, 'renderizar_pdf', side_effect=RuntimeError('privado')):
            resposta = self.gerar(confirmar_remocao_id=primeira)
        self.assertEqual(resposta.json(), {'codigo': 'pdf_indisponivel'})
        self.assertTrue(VersaoQuadrante.objects.filter(pk=primeira).exists())
        self.assertEqual(EventoAuditoriaEncontro.objects.count(), antes)
        with patch.object(quadrante, 'MAX_PDF_BYTES', 2):
            resposta = self.gerar(confirmar_remocao_id=primeira)
        self.assertEqual((resposta.status_code, resposta.json()['limite']), (400, 'pdf_bytes'))
        self.assertEqual(EventoAuditoriaEncontro.objects.count(), antes)

    def test_snapshot_apelido_estado_e_telefone_cadastro(self):
        pessoa = Pessoa.objects.create(nome='Fictícia', apelido='Fica')
        ConviteEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, finalidade='participar', status='confirmado')
        EnderecoPessoa.objects.create(pessoa=pessoa, estado='DF')
        TelefonePessoa.objects.create(pessoa=pessoa, numero='1')
        TelefonePessoa.objects.create(pessoa=pessoa, numero='2', whatsapp=True)
        pk = self.gerar().json()['id']
        dados = VersaoQuadrante.objects.get(pk=pk).snapshot
        self.assertEqual(dados['schema_version'], 2)
        encontrista = dados['encontristas'][0]
        self.assertEqual((encontrista['apelido'], encontrista['endereco']['uf'], encontrista['telefone']), ('Fica', 'DF', '2'))

    def test_limites_dias_e_retencao_inconsistente(self):
        calendario = self.encontro.calendarios.get(vigente=True)
        for indice in range(2, 11):
            DiaEncontro.objects.create(calendario=calendario, ordem=indice, data=date(2030, 1, 1) + timedelta(days=indice - 1))
        self.assertEqual(self.gerar().status_code, 201)
        DiaEncontro.objects.create(calendario=calendario, ordem=11, data=date(2030, 1, 11))
        antes = EventoAuditoriaEncontro.objects.count()
        resposta = self.gerar()
        self.assertEqual(resposta.json(), {'codigo': 'limite_excedido', 'limite': 'dias', 'maximo': 10})
        self.assertEqual(EventoAuditoriaEncontro.objects.count(), antes)
        for numero in (2, 3):
            VersaoQuadrante.objects.create(encontro=self.encontro, numero=numero, gerado_por=self.user, schema_version=1, snapshot={})
        resposta = self.gerar()
        self.assertEqual((resposta.status_code, resposta.json()['codigo']), (409, 'retencao_inconsistente'))
        self.assertEqual([v['numero'] for v in self.client.get(self.url, {'encontro': self.encontro.pk}).json()], [3, 2])
        self.assertEqual(EventoAuditoriaEncontro.objects.count(), antes)
