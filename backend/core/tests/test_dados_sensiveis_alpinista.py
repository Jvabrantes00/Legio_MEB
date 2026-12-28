from core.models import Alpinista, LogSistema
from core.roles import SiaRole
from core.tests.factories import make_alpinista
from core.tests.test_authorization import SiaAuthorizationTestCase


class DadosSensiveisAlpinistaTests(SiaAuthorizationTestCase):
    cuidado = {
        'restricaoSaude': 'Restrição fictícia',
        'medicacao': 'Medicação fictícia',
        'is_neurodivergente': True,
        'tipo_neurodivergente': 'Tipo fictício',
    }
    cpf = '52998224725'
    lista = '/api/alpinistas/'

    def setUp(self):
        self.usuario = self.make_user('fichas', SiaRole.FICHAS)
        self.authenticate(self.usuario)
        self.pessoa = make_alpinista(cpf=self.cpf, **self.cuidado)
        self.url = f'{self.lista}{self.pessoa.pk}/'
        self.logs = LogSistema.objects.filter(acao='LOGIN', modulo='Alpinista')

    def conferir_perfil(self, dados, mascara='***.***.***-25'):
        self.assertEqual(dados['cpf'], mascara)
        self.assertTrue(self.cuidado.keys().isdisjoint(dados))

    def conferir_banco(self, pessoa):
        pessoa.refresh_from_db()
        self.assertEqual(pessoa.cpf, self.cpf)
        for campo, valor in self.cuidado.items():
            self.assertEqual(getattr(pessoa, campo), valor)

    def test_lista_detalhe_e_patch_sem_protegidos(self):
        self.conferir_perfil(self.client.get(self.lista).json()['results'][0])
        self.conferir_perfil(self.client.get(self.url).json())
        resposta = self.client.patch(self.url, {'nome': 'Nome atualizado'}, format='json')
        self.assertEqual(resposta.status_code, 200)
        self.conferir_perfil(resposta.json())
        self.conferir_banco(self.pessoa)
        self.assertEqual(self.pessoa.nome, 'Nome atualizado')
        sem_cpf = make_alpinista(cpf=None)
        self.conferir_perfil(self.client.get(f'{self.lista}{sem_cpf.pk}/').json(), None)

    def test_criacao_grava_e_protege(self):
        resposta = self.client.post(self.lista, {
            'nome': 'Pessoa fictícia', 'telefone': '6100000000',
            'email': 'nova@example.test', 'cpf': '11144477735', **self.cuidado,
        }, format='json')
        self.assertEqual(resposta.status_code, 201)
        self.conferir_perfil(resposta.json(), '***.***.***-35')
        pessoa = Alpinista.objects.get(pk=resposta.json()['id'])
        self.assertEqual(pessoa.cpf, '11144477735')
        for campo, valor in self.cuidado.items():
            self.assertEqual(getattr(pessoa, campo), valor)

    def test_patch_com_mascara_nao_altera_banco(self):
        resposta = self.client.patch(self.url, {
            'cpf': '***.***.***-25', 'medicacao': None,
        }, format='json')
        self.assertEqual(resposta.status_code, 400)
        self.assertIn('cpf', resposta.json())
        self.conferir_banco(self.pessoa)

    def conferir_acesso(self, acao, corpo, esperado, acesso):
        antes = self.logs.count()
        resposta = self.client.post(self.url + acao, corpo, format='json')
        self.assertEqual(resposta.status_code, 200)
        self.assertEqual(resposta.json(), esperado)
        self.assertEqual(resposta['Cache-Control'], 'no-store')
        self.assertEqual(self.logs.count(), antes + 1)
        log = self.logs.latest('pk')
        self.assertEqual(log.usuario, self.usuario)
        self.assertEqual(log.descricao, f'Acesso ao Alpinista {self.pessoa.pk}: {acesso}.')

    def test_revelacoes_e_logs_sem_conteudo_sensivel(self):
        self.conferir_acesso('revelar-cpf/', {}, {'cpf': self.cpf}, 'CPF')
        for motivo in (
            'preparacao_encontro', 'cuidado_atividade',
            'atualizacao_cadastral', 'pedido_titular',
        ):
            with self.subTest(motivo=motivo):
                self.conferir_acesso(
                    'revelar-cuidado/', {'motivo': motivo}, self.cuidado, f'cuidado ({motivo})',
                )

    def test_perfil_resumido_nao_revela(self):
        self.authenticate(self.make_user('musica', SiaRole.MME))
        for acao, corpo in (
            ('revelar-cpf/', {}),
            ('revelar-cuidado/', {'motivo': 'pedido_titular'}),
        ):
            resposta = self.client.post(self.url + acao, corpo, format='json')
            self.assertEqual(resposta.status_code, 403)
        self.assertFalse(self.logs.exists())

    def test_corpo_invalido_sem_eco_nem_log(self):
        for corpo in (
            {}, {'motivo': ''}, {'motivo': 'conteudo-privado'},
            {'motivo': 'pedido_titular', 'extra': 'conteudo-privado'},
        ):
            resposta = self.client.post(self.url + 'revelar-cuidado/', corpo, format='json')
            self.assertEqual(resposta.status_code, 400)
            self.assertNotIn('conteudo-privado', resposta.content.decode())
        resposta = self.client.post(self.url + 'revelar-cpf/', {'extra': True}, format='json')
        self.assertEqual(resposta.status_code, 400)
        self.assertFalse(self.logs.exists())
