import logging
import os
import runpy
import sys
from types import SimpleNamespace
from unittest.mock import Mock, patch

from django.core.cache.backends.locmem import LocMemCache
from django.core.cache.backends.redis import RedisCache
from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase

from core.throttles import LoginAccountThrottle
from setup import settings
from setup.log_seguro import FormatterSeguro
from setup.producao import ajustes_producao


class ProducaoTests(SimpleTestCase):
    def setUp(self):
        self.valores = {
            'env': {'SIA_CACHE_URL': 'rediss://cache.invalid/1'},
            'debug': False,
            'hosts': ['app.invalid'],
            'secret_key': 'chave-ficticia-' * 4,
            'jwt_key': 'jwt-ficticio-' * 3,
        }

    def test_recusas_sem_eco(self):
        casos = (
            ('debug', True, 'True'),
            ('hosts', ['app.invalid', '*'], '*'),
            ('secret_key', 'x' * 49, 'x' * 49),
            ('jwt_key', 'y' * 31, 'y' * 31),
            ('jwt_key', self.valores['secret_key'], self.valores['secret_key']),
            ('env', {}, 'None'),
            ('env', {'SIA_CACHE_URL': 'http://marcador.invalid'}, 'marcador.invalid'),
        )
        for campo, valor, marcador in casos:
            with self.subTest(campo=campo):
                with self.assertRaises(ImproperlyConfigured) as erro:
                    ajustes_producao(**{**self.valores, campo: valor})
                self.assertNotIn(marcador, str(erro.exception))

    def test_cache_cookies_borda_e_logs(self):
        for url in ('redis://cache.invalid/1', 'rediss://cache.invalid/1'):
            self.valores['env']['SIA_CACHE_URL'] = url
            ajustes = ajustes_producao(**self.valores)
            cache = ajustes['CACHES']['default']
            self.assertEqual(cache['BACKEND'], 'django.core.cache.backends.redis.RedisCache')
            self.assertEqual(cache['LOCATION'], url)
            self.assertTrue(cache['KEY_PREFIX'])
            self.assertTrue(ajustes['SESSION_COOKIE_SECURE'])
            self.assertTrue(ajustes['CSRF_COOKIE_SECURE'])
            self.assertFalse(ajustes.get('SECURE_SSL_REDIRECT'))
            self.assertFalse(ajustes.get('SECURE_HSTS_SECONDS'))
            self.assertCountEqual(ajustes['SILENCED_SYSTEM_CHECKS'],
                                  ['security.W004', 'security.W008'])
        config = ajustes['LOGGING']
        self.assertEqual(config['root'], {'handlers': ['stderr'], 'level': 'INFO'})
        self.assertEqual(list(config['handlers']), ['stderr'])
        handler = config['handlers']['stderr']
        self.assertEqual(handler['stream'], 'ext://sys.stderr')
        self.assertEqual(config['formatters'][handler['formatter']]['()'],
                         'setup.log_seguro.FormatterSeguro')
        for nome in ('django', 'django.request', 'django.security', 'django.server'):
            self.assertEqual(config['loggers'][nome]['handlers'], [])
            self.assertTrue(config['loggers'][nome]['propagate'])

    def test_sem_producao_preserva_desenvolvimento(self):
        env = {
            'DJANGO_DEBUG': 'true', 'DJANGO_ALLOWED_HOSTS': '*',
            'DJANGO_SECRET_KEY': 'ficticia', 'JWT_SIGNING_KEY': 'ficticia',
            'POSTGRES_DB': 'teste', 'POSTGRES_USER': 'teste', 'POSTGRES_PASSWORD': 'teste',
        }
        for flags in ({}, {'SIA_PRODUCAO': 'false'}):
            with self.subTest(flags=flags), patch.dict(os.environ, {**env, **flags}, clear=True):
                with patch('dotenv.load_dotenv'), patch('setup.producao.ajustes_producao') as aplicar:
                    valores = runpy.run_path(settings.__file__, run_name='setup.settings_teste')
                aplicar.assert_not_called()
                self.assertTrue(valores['DEBUG'])
                self.assertEqual(valores['ALLOWED_HOSTS'], ['*'])
                for nome in ('CACHES', 'LOGGING', 'SESSION_COOKIE_SECURE',
                             'CSRF_COOKIE_SECURE', 'SILENCED_SYSTEM_CHECKS'):
                    self.assertNotIn(nome, valores)


class LogSeguroTests(SimpleTestCase):
    def test_argumentos_e_cadeia_de_excecoes(self):
        try:
            try:
                raise ValueError('MARCADOR_CAUSA')
            except ValueError as causa:
                raise RuntimeError('MARCADOR_ERRO') from causa
        except RuntimeError:
            registro = logging.LogRecord('django.request', logging.ERROR, __file__, 1,
                                         'Falha %s', ('MARCADOR_ARG',), sys.exc_info())
        registro.status_code = 500
        registro.exc_text = 'MARCADOR_CACHE'
        registro.stack_info = 'MARCADOR_PILHA'
        formatter = FormatterSeguro()
        texto = formatter.format(registro)
        self.assertNotIn('MARCADOR', texto)
        for trecho in ('ERROR', 'django.request', 'Falha %s', 'status_code=500',
                       'ValueError', 'RuntimeError', 'test_producao.py:', self._testMethodName):
            self.assertIn(trecho, texto)
        registro.name = 'django.security.DisallowedHost'
        registro.msg = 'MARCADOR_ERRO'
        self.assertNotIn('MARCADOR', formatter.format(registro))

    def test_mensagem_objeto_mostra_apenas_tipo(self):
        registro = logging.LogRecord('core', logging.INFO, __file__, 1,
                                     {'dado': 'MARCADOR_OBJETO'}, (), None)
        texto = FormatterSeguro().format(registro)
        self.assertIn('dict', texto)
        self.assertNotIn('MARCADOR', texto)


class LoginLockTests(SimpleTestCase):
    def setUp(self):
        self.request = SimpleNamespace(method='POST', data={'username': 'conta-ficticia'})
        self.throttle = LoginAccountThrottle()
        self.cache = LocMemCache('teste-ops02a', {})
        self.throttle.cache = self.cache
        self.addCleanup(self.cache.clear)

    def test_ocupado_recusa_sem_apagar_lock_alheio(self):
        with patch.object(self.cache, 'add', return_value=False) as add, \
                patch.object(self.cache, 'delete') as delete, patch('core.throttles.sleep'):
            self.assertFalse(self.throttle.allow_request(self.request, None))
            self.assertEqual(add.call_count, 3)
            self.assertGreater(self.throttle.wait(), 0)
            self.assertIsNone(self.cache.get(self.throttle.key))
            delete.assert_not_called()

    def test_libera_apos_contar_e_apos_recusar_por_limite(self):
        for tentativa in range(6):
            self.assertEqual(self.throttle.allow_request(self.request, None), tentativa < 5)
            self.assertIsNone(self.cache.get(self.throttle.key + ':lock'))
        self.assertEqual(len(self.cache.get(self.throttle.key)), 5)

    def test_libera_e_propaga_erro_de_gravacao(self):
        with patch.object(self.cache, 'set', side_effect=ConnectionError):
            with self.assertRaises(ConnectionError):
                self.throttle.allow_request(self.request, None)
        self.assertIsNone(self.cache.get(self.throttle.key + ':lock'))

    def test_redis_sem_conexao_nao_libera_login(self):
        with patch.object(self.cache, 'add', side_effect=ConnectionError):
            with self.assertRaises(ConnectionError):
                self.throttle.allow_request(self.request, None)

    def test_redis_condiciona_gravacao_e_liberacao_ao_mesmo_dono(self):
        cache = RedisCache('redis://cache.invalid/1', {'KEY_PREFIX': 'teste'})
        self.throttle.cache = cache
        cliente = Mock()
        cliente.set.return_value = True
        cliente.get.return_value = None
        with patch.object(cache._cache, 'get_client', return_value=cliente):
            for gravado in (True, False):
                with self.subTest(gravado=gravado):
                    cliente.reset_mock()
                    cliente.eval.side_effect = [int(gravado), int(gravado)]
                    self.assertEqual(self.throttle.allow_request(self.request, None), gravado)
                    lock, dono = cliente.set.call_args.args
                    self.assertTrue(cliente.set.call_args.kwargs['nx'])
                    self.assertGreater(cliente.set.call_args.kwargs['ex'], 0)
                    gravar, liberar = cliente.eval.call_args_list
                    self.assertEqual(gravar.args[1:5], (2, lock, cache.make_key(self.throttle.key), dono))
                    self.assertEqual(liberar.args[1:], (1, lock, dono))
                    if not gravado:
                        self.assertGreater(self.throttle.wait(), 0)
