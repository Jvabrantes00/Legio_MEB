import os
from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.core.management.base import CommandError
from django.db import connection
from django.test import TestCase, override_settings
from django.test.utils import CaptureQueriesContext

from core.management.commands.seed_demo import _dataset_exists_and_is_complete
from core.management.commands.seed_formacao import ESPECIFICACOES
from core.models import (
    Encontro, PalestranteSessao, ParticipacaoEncontro, Pessoa,
    SessaoFormativa, TemplateEquipeEncontro, TrabalhoEncontro,
)


@override_settings(DEBUG=True)
class SeedFormacaoTests(TestCase):
    def demo(self):
        with patch.dict(os.environ, {'SIA_ENVIRONMENT': 'development'}):
            call_command('seed_demo', password='senha-exclusiva-de-teste', stdout=StringIO())

    def seed(self, nome='sia_homolog', confirmacao='sia_homolog'):
        saida = StringIO()
        with patch.dict(os.environ, {'SIA_ENVIRONMENT': 'development'}), patch(
            'core.management.commands.seed_formacao._nome_do_banco', return_value=nome,
        ):
            call_command('seed_formacao', confirmar_banco=confirmacao, stdout=saida)
        return saida.getvalue()

    def assert_sem_escritas(self, funcao):
        with CaptureQueriesContext(connection) as consultas:
            with self.assertRaises(CommandError):
                funcao()
        self.assertFalse([q['sql'] for q in consultas if q['sql'].lstrip().upper().startswith(('INSERT', 'UPDATE', 'DELETE'))])

    def test_travas_e_seed_demo_obrigatorio(self):
        with override_settings(DEBUG=False):
            self.assert_sem_escritas(self.seed)
        with patch.dict(os.environ, {'SIA_ENVIRONMENT': 'production'}), patch(
            'core.management.commands.seed_formacao._nome_do_banco', return_value='sia_homolog',
        ):
            self.assert_sem_escritas(lambda: call_command('seed_formacao', confirmar_banco='sia_homolog'))
        self.assert_sem_escritas(lambda: self.seed(nome='sia_dev', confirmacao='sia_dev'))
        self.assert_sem_escritas(lambda: self.seed(confirmacao='outro_homolog'))
        self.assert_sem_escritas(self.seed)

    def test_estrutura_e_repeticao(self):
        self.demo()
        pessoas = Pessoa.objects.count()
        modelos = TemplateEquipeEncontro.objects.count()
        self.seed()
        encontros = [Encontro.objects.get(encontro=spec[0]) for spec in ESPECIFICACOES]
        andamento, finalizado, adiado, cancelado, acampamento = encontros
        self.assertEqual([e.status for e in encontros], [
            Encontro.Status.EM_ANDAMENTO, Encontro.Status.FINALIZADO,
            Encontro.Status.ADIADO, Encontro.Status.CANCELADO, Encontro.Status.AGENDADO,
        ])
        sessoes = list(SessaoFormativa.objects.filter(encontro=andamento).order_by('pk'))
        self.assertEqual([s.palestrantes.count() for s in sessoes], [0, 1, 2])
        self.assertTrue(all(s.status == SessaoFormativa.Status.PLANEJADA for s in sessoes))
        historicas = SessaoFormativa.objects.filter(encontro=finalizado)
        self.assertEqual(historicas.filter(status=SessaoFormativa.Status.REALIZADA).count(), 3)
        self.assertEqual(historicas.filter(status=SessaoFormativa.Status.PLANEJADA).count(), 1)
        self.assertEqual(historicas.filter(status=SessaoFormativa.Status.CANCELADA).count(), 1)
        self.assertTrue(PalestranteSessao.objects.filter(sessao_formativa__encontro=finalizado, status=PalestranteSessao.Status.MINISTROU).exists())
        self.assertTrue(PalestranteSessao.objects.filter(sessao_formativa__encontro=finalizado, status=PalestranteSessao.Status.NAO_MINISTROU, perfil_alpinista__isnull=True).exists())
        self.assertEqual(ParticipacaoEncontro.objects.filter(encontro=finalizado, resultado=ParticipacaoEncontro.Resultado.CONCLUIU).count(), 12)
        self.assertEqual(TrabalhoEncontro.objects.filter(encontro=finalizado, status=TrabalhoEncontro.Status.TRABALHOU).count(), 2)
        self.assertFalse(TrabalhoEncontro.objects.filter(encontro__in=encontros, pessoa__vinculo_usuario__usuario__username='demo.sem_papel').exists())
        for encontro in (adiado, cancelado):
            self.assertEqual(SessaoFormativa.objects.filter(encontro=encontro, status=SessaoFormativa.Status.PLANEJADA).count(), 1)
        self.assertFalse(SessaoFormativa.objects.filter(encontro=acampamento).exists())
        self.assertFalse(Encontro.objects.filter(tipo=Encontro.Tipo.AVC).exists())
        self.assertEqual(Pessoa.objects.count(), pessoas)
        self.assertEqual(TemplateEquipeEncontro.objects.count(), modelos)
        self.assertTrue(_dataset_exists_and_is_complete())
        antes = [list(model.objects.order_by('pk').values_list('pk', flat=True)) for model in
                 (Encontro, SessaoFormativa, PalestranteSessao, TrabalhoEncontro, ParticipacaoEncontro)]
        with CaptureQueriesContext(connection) as consultas:
            saida = self.seed()
        self.assertIn('nada foi alterado', saida)
        self.assertFalse([q['sql'] for q in consultas if q['sql'].lstrip().upper().startswith(('INSERT', 'UPDATE', 'DELETE'))])
        self.assertEqual(antes, [list(model.objects.order_by('pk').values_list('pk', flat=True)) for model in
                                 (Encontro, SessaoFormativa, PalestranteSessao, TrabalhoEncontro, ParticipacaoEncontro)])

    def test_parcial_recusado(self):
        self.demo()
        Encontro.objects.create(encontro=ESPECIFICACOES[0][0], tipo=Encontro.Tipo.ESCALADA,
                                data_referencia='2027-06-01', data_exato='2027-06-01')
        self.assert_sem_escritas(self.seed)

    def test_completo_nao_exige_status_originais_nem_seed_demo(self):
        self.demo()
        self.seed()
        encontro = Encontro.objects.get(encontro=ESPECIFICACOES[0][0])
        Encontro.objects.filter(pk=encontro.pk).update(status=Encontro.Status.CANCELADO)
        SessaoFormativa.objects.filter(encontro=encontro).update(status=SessaoFormativa.Status.CANCELADA)
        with patch('core.management.commands.seed_formacao._dataset_exists_and_is_complete',
                   side_effect=AssertionError('não deve verificar seed_demo')):
            self.assertIn('nada foi alterado', self.seed())

    def test_falha_intermediaria_reverte(self):
        self.demo()
        with patch('core.management.commands.seed_formacao._sessao', side_effect=RuntimeError('falha simulada')):
            with self.assertRaisesMessage(RuntimeError, 'falha simulada'):
                self.seed()
        self.assertFalse(Encontro.objects.filter(encontro__in=[x[0] for x in ESPECIFICACOES]).exists())
        self.assertTrue(_dataset_exists_and_is_complete())
