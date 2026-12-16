from unittest import skipUnless
from threading import Event, Thread

from django.contrib.auth import get_user_model
from django.db import IntegrityError, connection, transaction
from django.db.models.signals import pre_delete
from django.test import TransactionTestCase
from rest_framework.test import APIClient

from core.models import Alpinista, Inscricao, ParticipacaoEvento, Pessoa
from core.tests.factories import make_alpinista, make_evento


@skipUnless(connection.vendor == 'postgresql', 'Requer PostgreSQL')
class ProtecaoAlpinistaPostgresTests(TransactionTestCase):
    def test_sql_direto_respeita_fk_do_historico_direto(self):
        # SQL direto não executa sinais e não consulta o histórico canônico.
        alpinista = make_alpinista()
        historico = ParticipacaoEvento.objects.create(alpinista=alpinista, evento=make_evento())
        tabela = connection.ops.quote_name(Alpinista._meta.db_table)
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                with connection.cursor() as cursor:
                    cursor.execute(f'DELETE FROM {tabela} WHERE id = %s', [alpinista.pk])
                connection.check_constraints()
        self.assertTrue(Alpinista.objects.filter(pk=alpinista.pk).exists())
        self.assertTrue(ParticipacaoEvento.objects.filter(pk=historico.pk).exists())

    def test_sql_direto_nao_consulta_historico_canonico(self):
        # Limite conhecido: SQL direto não chama pre_delete nem examina Pessoa.
        pessoa = Pessoa.objects.create(nome='Pessoa fictícia')
        alpinista = make_alpinista(pessoa=pessoa)
        historico = Inscricao.objects.create(pessoa=pessoa, tipo=Inscricao.Tipo.ESCALADA)
        tabela = connection.ops.quote_name(Alpinista._meta.db_table)
        with transaction.atomic(), connection.cursor() as cursor:
            cursor.execute(f'DELETE FROM {tabela} WHERE id = %s', [alpinista.pk])
        self.assertFalse(Alpinista.objects.filter(pk=alpinista.pk).exists())
        self.assertTrue(Inscricao.objects.filter(pk=historico.pk, pessoa=pessoa).exists())

    def test_exclusao_concorre_com_criacao_de_historico(self):
        for tipo in ('direto', 'canonico'):
            with self.subTest(tipo=tipo):
                self.concorrer_criacao_e_exclusao(tipo)

    def concorrer_criacao_e_exclusao(self, tipo):
        pessoa = Pessoa.objects.create(nome='Pessoa fictícia')
        alpinista = make_alpinista(pessoa=pessoa)
        evento = make_evento()
        usuario = get_user_model().objects.create_superuser(f'tecnico-{tipo}', 'tecnico@example.test', 'teste')
        criado = Event()
        excluir_iniciou = Event()
        liberar = Event()
        resultados = {}
        erros = []

        def criar():
            try:
                try:
                    with transaction.atomic():
                        with connection.cursor() as cursor:
                            cursor.execute("SET LOCAL lock_timeout = '2s'")
                            cursor.execute("SET LOCAL statement_timeout = '4s'")
                        if tipo == 'direto':
                            objeto = ParticipacaoEvento.objects.create(alpinista_id=alpinista.pk, evento_id=evento.pk)
                        else:
                            objeto = Inscricao.objects.create(pessoa_id=pessoa.pk, tipo=Inscricao.Tipo.ESCALADA)
                        resultados['pk'] = objeto.pk
                        criado.set()
                        if not liberar.wait(5):
                            raise AssertionError('Prazo de liberação excedido')
                    resultados['criado'] = True
                except IntegrityError:
                    resultados['criado'] = False
            except Exception as exc:
                erros.append(exc)
                criado.set()
            finally:
                connection.close()

        def excluir():
            try:
                with connection.cursor() as cursor:
                    cursor.execute("SET lock_timeout = '2s'")
                    cursor.execute("SET statement_timeout = '4s'")
                cliente = APIClient()
                cliente.force_authenticate(usuario)
                resultados['status'] = cliente.delete(f'/api/alpinistas/{alpinista.pk}/').status_code
            except Exception as exc:
                erros.append(exc)
                excluir_iniciou.set()
            finally:
                connection.close()

        def marcou_exclusao(sender, instance, **kwargs):
            if instance.pk == alpinista.pk:
                excluir_iniciou.set()

        # Máximo: duas threads e duas conexões adicionais por caso.
        criador = Thread(target=criar, daemon=True)
        exclusor = Thread(target=excluir, daemon=True)
        self.assertEqual(len((criador, exclusor)), 2)
        pre_delete.connect(marcou_exclusao, sender=Alpinista, weak=False)
        criador.start()
        try:
            self.assertTrue(criado.wait(5), 'Criação não iniciou no prazo')
            exclusor.start()
            self.assertTrue(excluir_iniciou.wait(5), 'Exclusão não iniciou no prazo')
        finally:
            liberar.set()
            criador.join(8)
            if exclusor.ident is not None:
                exclusor.join(8)
            pre_delete.disconnect(marcou_exclusao, sender=Alpinista)
        self.assertFalse(criador.is_alive())
        self.assertFalse(exclusor.is_alive())
        self.assertEqual(erros, [])
        self.assertIn(resultados['status'], (204, 400))
        modelo = ParticipacaoEvento if tipo == 'direto' else Inscricao
        if resultados['criado']:
            self.assertTrue(modelo.objects.filter(pk=resultados['pk']).exists())
        if tipo == 'direto':
            self.assertFalse(
                ParticipacaoEvento.objects.filter(pk=resultados['pk'])
                .exclude(alpinista_id__in=Alpinista.objects.values('pk')).exists()
            )
            if resultados['criado']:
                self.assertTrue(Alpinista.objects.filter(pk=alpinista.pk).exists())
