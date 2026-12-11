from datetime import datetime, timezone
from unittest.mock import patch

from cryptography.fernet import Fernet
from django.contrib.auth.models import Group, User
from django.test import SimpleTestCase, override_settings

from core.models import (
    ConviteEncontro, DadosCuidadoInscricao, EventoAuditoriaEncontro,
    InscricaoEncontro, Pessoa, VersaoQuadrante, VersaoQuadrantePdf,
)
from core.services import quadrante, quadrante_pdf, quadrante_saude
from core.tests.base import AuthenticatedAPITestCase
from core.tests.factories import make_encontro_canonico
from core.tests.test_quadrante_pdf import snapshot
from core.tests.test_quadrante_versoes import preparar_calendario


MARCADOR = 'SAUDE_FICTICIA_UNICA_5139'
TEXTO_LONGO = 'TEXTO_LONGO_UNICO_7461' + 'x' * 20000 + 'FIM_LONGO_7461'
MOTIVO = 'cuidado_encontro'


class QuadranteSaudePdfHtmlTests(SimpleTestCase):
    def render(self, formato, **kwargs):
        return quadrante_pdf.renderizar_html(
            snapshot(), formato, numero=1,
            gerado_em=datetime(2030, 1, 1, tzinfo=timezone.utc),
            logo_data_uri='data:logo', **kwargs,
        )

    def test_conteudo_integral_e_escopo(self):
        saude = {'encontristas': {'1': {
            'possui_alergias': 'sim', 'alergias': '',
            'neurodivergencia_apoio': 'prefere_nao_informar',
            'outras_informacoes': TEXTO_LONGO + MARCADOR + '<script>\nlinha',
        }}}
        html = self.render('detalhado_saude', saude=saude, motivo=MOTIVO)
        self.assertIn(TEXTO_LONGO, html)
        self.assertIn(MARCADOR, html)
        self.assertIn('&lt;script&gt;\nlinha', html)
        self.assertIn('sim (sem detalhe informado)', html)
        self.assertIn('prefere não informar', html)
        self.assertIn('não informado', html)
        self.assertIn('CONFIDENCIAL – Este documento CONTÉM dados de saúde', html)
        self.assertIn('Motivo do acesso: Cuidado durante o Encontro', html)
        self.assertEqual(html.count('Saúde e cuidados'), 1)
        self.assertLess(html.index('Palestra Tema'), html.index('Saúde e cuidados'))
        for _, rotulo in quadrante_pdf._CAMPOS_SAUDE:
            self.assertIn(rotulo, html)
        for formato in ('resumido', 'detalhado'):
            html_sem = self.render(formato)
            self.assertNotIn(MARCADOR, html_sem)
            self.assertNotIn('Saúde e cuidados', html_sem)
            if formato == 'detalhado':
                self.assertIn('CONFIDENCIAL – Este documento não contém dados de saúde', html_sem)

    def test_argumentos_obrigatorios_e_incompativeis(self):
        for formato in ('resumido', 'detalhado'):
            with self.assertRaises(ValueError):
                self.render(formato, saude={})
            with self.assertRaises(ValueError):
                quadrante_pdf.renderizar_pdf(snapshot(), formato, numero=1, gerado_em=datetime.now(timezone.utc), saude={})
        for args in ({}, {'saude': {}}, {'motivo': MOTIVO}, {'saude': {}, 'motivo': 'invalido'}):
            with self.assertRaises(ValueError):
                self.render('detalhado_saude', **args)
            with self.assertRaises(ValueError):
                quadrante_pdf.renderizar_pdf(snapshot(), 'detalhado_saude', numero=1, gerado_em=datetime.now(timezone.utc), **args)

    def test_sem_registro_de_pessoa(self):
        html = self.render('detalhado_saude', saude={'encontristas': {}}, motivo=MOTIVO)
        self.assertIn('Saúde e cuidados', html)
        self.assertGreaterEqual(html.count('não informado'), 14)


class QuadranteSaudePdfApiTests(AuthenticatedAPITestCase):
    def setUp(self):
        super().setUp()
        self.user.groups.add(Group.objects.get_or_create(name='Fichas')[0])
        self.user.groups.add(Group.objects.get(name='Saúde do Quadrante'))
        self.encontro = make_encontro_canonico()
        preparar_calendario(self.encontro)
        self.url = '/api/quadrante-versoes/'
        self.encontrista, inscricao = self.pessoa('Pessoa fictícia')
        DadosCuidadoInscricao.objects.create(inscricao=inscricao, outras_informacoes=MARCADOR)
        self.pessoa('Pessoa sem inscrição', inscrita=False)
        with patch.object(quadrante.quadrante_pdf, 'renderizar_pdf', return_value=b'%PDF-resumido'):
            self.pk = self.gerar().json()['id']
        self.pdf_url = f'{self.url}{self.pk}/pdf/detalhado-saude/'

    def pessoa(self, nome, inscrita=True):
        pessoa = Pessoa.objects.create(nome=nome)
        ConviteEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, finalidade='participar', status='confirmado')
        inscricao = InscricaoEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, origem='publica', status='enviada') if inscrita else None
        return pessoa, inscricao

    def gerar(self):
        return self.client.post(self.url, {'encontro_id': self.encontro.pk}, format='json')

    def baixar(self, motivo=MOTIVO):
        return self.client.get(self.pdf_url, {'motivo': motivo})

    def test_perfis_e_negacao(self):
        grupo = Group.objects.get(name='Saúde do Quadrante')
        casos = (('Fichas', False, 403), ('Fichas', True, 200),
                 ('Diretoria', False, 403), ('Diretoria', True, 200),
                 ('Suporte', False, 200), ('Formação', True, 403))
        for indice, (papel, tem_grupo, esperado) in enumerate(casos):
            usuario = User.objects.create_user(username=f'perfil-{indice}')
            usuario.groups.add(Group.objects.get_or_create(name=papel)[0])
            if tem_grupo:
                usuario.groups.add(grupo)
            self.client.force_authenticate(user=usuario)
            with patch.object(quadrante.quadrante_pdf, 'renderizar_pdf', return_value=b'%PDF-ficticio'):
                resposta = self.baixar()
            self.assertEqual(resposta.status_code, esperado)
            if papel in ('Fichas', 'Diretoria') and not tem_grupo:
                self.assertEqual(resposta.json(), {'codigo': 'saude_sem_permissao'})
                self.assertTrue(EventoAuditoriaEncontro.objects.filter(fato='quadrante.saude_negada', ator=usuario).exists())
        superuser = User.objects.create_superuser(username='super-pdf', password='ficticia')
        self.client.force_authenticate(user=superuser)
        with patch.object(quadrante.quadrante_pdf, 'renderizar_pdf', return_value=b'%PDF-ficticio'):
            self.assertEqual(self.baixar().status_code, 200)
        superuser.is_active = False
        superuser.save()
        self.assertEqual(self.baixar().status_code, 403)
        self.client.force_authenticate(user=None)
        self.assertEqual(self.baixar().status_code, 401)

    def test_motivos_e_auditoria(self):
        for consulta in ('', '?motivo=invalido', '?motivo=emergencia&motivo=emergencia'):
            resposta = self.client.get(self.pdf_url + consulta)
            self.assertEqual((resposta.status_code, resposta.json()['codigo']), (400, 'motivo_invalido'))
        for motivo in quadrante_saude.MOTIVOS:
            with patch.object(quadrante.quadrante_pdf, 'renderizar_pdf', return_value=b'%PDF-ficticio'):
                resposta = self.baixar(motivo)
            self.assertEqual(resposta.status_code, 200)
            self.assertEqual(resposta['Content-Type'], 'application/pdf')
            self.assertEqual(resposta['Cache-Control'], 'no-store, private')
            self.assertEqual(resposta['X-Content-Type-Options'], 'nosniff')
            self.assertIn(f'quadrante-{self.encontro.pk}-v1-detalhado-saude.pdf', resposta['Content-Disposition'])
            self.assertTrue(resposta.content.startswith(b'%PDF'))
        eventos = EventoAuditoriaEncontro.objects.filter(fato='quadrante.pdf_saude_baixado')
        self.assertEqual(eventos.count(), 4)
        self.assertEqual({evento.valor_novo['motivo'] for evento in eventos}, set(quadrante_saude.MOTIVOS))
        for evento in eventos:
            self.assertEqual(evento.valor_novo, {'numero': 1, 'schema_version': 2, 'formato': 'detalhado_saude', 'motivo': evento.valor_novo['motivo']})
        with patch.object(quadrante, 'auditar', side_effect=RuntimeError('erro fictício')):
            with patch.object(quadrante.quadrante_pdf, 'renderizar_pdf', return_value=b'%PDF-ficticio'):
                resposta = self.baixar()
        self.assertEqual((resposta.status_code, resposta.json()['codigo']), (503, 'pdf_indisponivel'))
        self.assertNotIn(b'%PDF', resposta.content)
        usuario = User.objects.create_user(username='fichas-sem-saude')
        usuario.groups.add(Group.objects.get(name='Fichas'))
        self.client.force_authenticate(user=usuario)
        with patch.object(quadrante, 'auditar', side_effect=RuntimeError('erro fictício')):
            resposta = self.baixar()
            self.assertEqual(resposta.status_code, 403)
            self.assertEqual(resposta.json(), {'codigo': 'saude_sem_permissao'})

    def test_antiga_chaves_e_token(self):
        resposta = self.client.get(f'{self.url}99999999/pdf/detalhado-saude/')
        self.assertEqual(resposta.status_code, 404)
        antiga = VersaoQuadrante.objects.create(encontro=self.encontro, numero=99, gerado_por=self.user, schema_version=2, snapshot={})
        resposta = self.client.get(f'{self.url}{antiga.pk}/pdf/detalhado-saude/', {'motivo': MOTIVO})
        self.assertEqual((resposta.status_code, resposta.json()['codigo']), (409, 'versao_sem_saude'))
        for chave in ('', 'invalida', Fernet.generate_key().decode()):
            with override_settings(SIA_QUADRANTE_SAUDE_KEY=chave):
                resposta = self.baixar()
                self.assertEqual((resposta.status_code, resposta.json()['codigo']), (409, 'saude_indisponivel'))
        with patch.object(quadrante_saude.VersaoQuadranteSaude.objects, 'filter') as consulta:
            consulta.return_value.first.return_value.conteudo = b'token-corrompido'
            resposta = self.baixar()
            self.assertEqual((resposta.status_code, resposta.json()['codigo']), (409, 'saude_indisponivel'))

    def test_privacidade_e_armazenamento(self):
        versao = VersaoQuadrante.objects.get(pk=self.pk)
        saude = quadrante_saude.ler(versao)
        html = quadrante_pdf.renderizar_html(versao.snapshot, 'detalhado_saude', numero=1,
            gerado_em=versao.gerado_em, logo_data_uri='data:logo', saude=saude, motivo=MOTIVO)
        self.assertIn(MARCADOR, html)
        self.assertEqual(html.count('Saúde e cuidados'), 2)
        for formato in ('resumido', 'detalhado'):
            resposta = self.client.get(f'{self.url}{self.pk}/pdf/{formato}/')
            self.assertEqual(resposta.status_code, 200)
            self.assertNotIn(MARCADOR.encode(), resposta.content)
        resposta = self.baixar()
        self.assertEqual(resposta.status_code, 200)
        self.assertTrue(resposta.content.startswith(b'%PDF'))
        for saida in (self.client.get(f'{self.url}{self.pk}/').content,
                      self.client.get(self.url, {'encontro': self.encontro.pk}).content,
                      str(list(EventoAuditoriaEncontro.objects.values())).encode()):
            self.assertNotIn(MARCADOR.encode(), saida)
        pdf = VersaoQuadrantePdf.objects.get(versao_id=self.pk)
        self.assertEqual(bytes(pdf.resumido), b'%PDF-resumido')
        self.assertEqual(VersaoQuadrantePdf.objects.filter(versao_id=self.pk).count(), 1)

    def test_sem_pdf_falha_render_e_limite(self):
        with patch.object(VersaoQuadrantePdf.objects, 'filter') as consulta:
            consulta.return_value.first.return_value = None
            resposta = self.baixar()
            self.assertEqual((resposta.status_code, resposta.json()['codigo']), (409, 'versao_sem_pdf'))
        with patch.object(quadrante.quadrante_pdf, 'renderizar_pdf', side_effect=RuntimeError('erro fictício')):
            resposta = self.baixar()
            self.assertEqual((resposta.status_code, resposta.json()['codigo']), (503, 'pdf_indisponivel'))
        with patch.object(quadrante, 'MAX_PDF_BYTES', 2), patch.object(quadrante.quadrante_pdf, 'renderizar_pdf', return_value=b'%PDF-ficticio'):
            resposta = self.baixar()
            self.assertEqual((resposta.status_code, resposta.json()['limite']), (400, 'pdf_bytes'))
