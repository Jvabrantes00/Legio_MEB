from unittest.mock import patch

from django.contrib.auth.models import Group, User
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction

from core.models import AtribuicaoGrupoCor, ConviteEncontro, Encontro, EventoAuditoriaEncontro, GrupoCorEncontro, ParticipacaoEncontro, Pessoa
from core.roles import SiaRole
from core.services import grupos_cores
from core.tests.base import AuthenticatedAPITestCase
from core.tests.factories import make_encontro_canonico


class GruposCoresTests(AuthenticatedAPITestCase):
    def setUp(self):
        super().setUp()
        self.encontro = make_encontro_canonico()
        self.pessoa = Pessoa.objects.create(nome='Pessoa de teste', email='pessoa@example.test')
        self.convite = ConviteEncontro.objects.create(encontro=self.encontro, pessoa=self.pessoa, finalidade='participar', status='confirmado')
        self.url = '/api/grupos-cores/'

    def criar_grupo(self, nome='Azul', cor='#0000FF'):
        return grupos_cores.criar(self.encontro, nome=nome, cor=cor, ator=self.user)

    def atribuir(self, grupo, pessoa=None):
        return grupos_cores.atribuir(self.encontro, pessoa or self.pessoa, grupo, ator=self.user)

    def participacao(self, pessoa, resultado):
        return ParticipacaoEncontro.objects.create(encontro=self.encontro, pessoa=pessoa, resultado=resultado, tipo_encontro=self.encontro.tipo)

    def test_fluxo_e_auditoria_sem_dados_pessoais(self):
        grupo = self.criar_grupo()
        outro = self.criar_grupo('Verde', '#00FF00')
        grupos_cores.editar(grupo, nome='Azul novo', ator=self.user)
        self.atribuir(grupo)
        atribuicao = AtribuicaoGrupoCor.objects.get(pessoa=self.pessoa)
        total = EventoAuditoriaEncontro.objects.count()
        atualizado = atribuicao.atualizado_em
        self.atribuir(grupo)
        atribuicao.refresh_from_db()
        self.assertEqual(atribuicao.atualizado_em, atualizado)
        self.assertEqual(EventoAuditoriaEncontro.objects.count(), total)
        self.atribuir(outro)
        self.atribuir(None)
        grupos_cores.remover(grupo, ator=self.user)
        eventos = EventoAuditoriaEncontro.objects.order_by('id')
        for evento in eventos:
            self.assertNotIn('Pessoa de teste', str(evento.valor_novo) + str(evento.valor_anterior))
            self.assertNotIn('pessoa@example.test', str(evento.valor_novo) + str(evento.valor_anterior))
            if evento.fato == 'grupo_cor.atribuicao':
                self.assertEqual((evento.entidade, evento.objeto_id), ('atribuicao_grupo_cor', str(atribuicao.pk)))
            else:
                self.assertEqual(evento.entidade, 'grupo_cor')
                self.assertEqual(evento.objeto_id, str(evento.valor_novo.get('grupo_id', evento.valor_anterior.get('grupo_id'))))

    def test_elegibilidade_e_perda_preservam_atribuicao(self):
        grupo = self.criar_grupo()
        self.atribuir(grupo)
        nao_confirmada = Pessoa.objects.create(nome='Não confirmada')
        ConviteEncontro.objects.create(encontro=self.encontro, pessoa=nao_confirmada, finalidade='participar', status='convidado')
        concluida = Pessoa.objects.create(nome='Concluída')
        self.participacao(concluida, 'concluiu')
        self.atribuir(grupo, concluida)
        with self.assertRaises(ValidationError):
            self.atribuir(grupo, nao_confirmada)
        falta = self.participacao(self.pessoa, 'faltou')
        dados = self.client.get(self.url + 'encontristas/', {'encontro': self.encontro.pk}).json()
        self.assertEqual(dados, [{'pessoa_id': concluida.pk, 'nome': concluida.nome, 'grupo_id': grupo.pk}])
        self.assertTrue(AtribuicaoGrupoCor.objects.filter(pessoa=self.pessoa).exists())
        self.assertEqual(self.client.get(self.url, {'encontro': self.encontro.pk}).json()[0]['total'], 1)
        falta.resultado = 'desistiu'
        falta.save(update_fields=['resultado'])
        self.assertFalse(grupos_cores.elegiveis(self.encontro).filter(pk=self.pessoa.pk).exists())

    def test_remocao_recusada_e_remocao_de_inelegivel(self):
        grupo = self.criar_grupo()
        self.atribuir(grupo)
        atribuicao = AtribuicaoGrupoCor.objects.get(pessoa=self.pessoa)
        total = EventoAuditoriaEncontro.objects.count()
        with self.assertRaises(ValidationError):
            grupos_cores.remover(grupo, ator=self.user)
        self.assertTrue(AtribuicaoGrupoCor.objects.filter(pk=atribuicao.pk).exists())
        self.assertTrue(GrupoCorEncontro.objects.filter(pk=grupo.pk).exists())
        self.assertEqual(EventoAuditoriaEncontro.objects.count(), total)
        self.participacao(self.pessoa, 'faltou')
        grupos_cores.remover(grupo, ator=self.user)
        evento = EventoAuditoriaEncontro.objects.get(fato='grupo_cor.retirado')
        self.assertEqual((evento.entidade, evento.objeto_id), ('atribuicao_grupo_cor', str(atribuicao.pk)))
        self.assertFalse(AtribuicaoGrupoCor.objects.filter(pk=atribuicao.pk).exists())
        self.assertFalse(GrupoCorEncontro.objects.filter(pk=grupo.pk).exists())

    def test_remocao_falha_atomica(self):
        grupo = self.criar_grupo()
        self.atribuir(grupo)
        self.participacao(self.pessoa, 'desistiu')
        antes = EventoAuditoriaEncontro.objects.count()
        original = grupos_cores._auditar
        def falhar_no_evento_final(*args, **kwargs):
            if args[2] == 'grupo_cor.removido':
                raise RuntimeError('falha simulada')
            return original(*args, **kwargs)
        with patch.object(grupos_cores, '_auditar', side_effect=falhar_no_evento_final):
            with self.assertRaises(RuntimeError):
                grupos_cores.remover(grupo, ator=self.user)
        self.assertTrue(GrupoCorEncontro.objects.filter(pk=grupo.pk).exists())
        self.assertTrue(AtribuicaoGrupoCor.objects.filter(grupo=grupo, pessoa=self.pessoa).exists())
        self.assertEqual(EventoAuditoriaEncontro.objects.count(), antes)

    def test_tipos_status_e_canonico(self):
        for tipo in Encontro.Tipo.values:
            for situacao in Encontro.Status.values:
                with self.subTest(tipo=tipo, status=situacao):
                    self.encontro.tipo, self.encontro.status = tipo, situacao
                    self.encontro.save(update_fields=['tipo', 'status'])
                    response = self.client.get(self.url, {'encontro': self.encontro.pk})
                    self.assertEqual(response.status_code, 200 if tipo in ('Escalada', 'Esppa') else 400)
                    response = self.client.post(self.url, {'encontro_id': self.encontro.pk, 'nome': 'X', 'cor': '#112233'}, format='json')
                    permitido = tipo in ('Escalada', 'Esppa') and situacao in ('agendado', 'em_preparacao', 'em_andamento', 'finalizado')
                    self.assertEqual(response.status_code, 201 if permitido else 400)
                    if permitido:
                        GrupoCorEncontro.objects.filter(encontro=self.encontro).delete()
        self.encontro.modelo_equipes = 'LEGADO'
        self.encontro.tipo = 'Escalada'
        self.encontro.save(update_fields=['modelo_equipes', 'tipo'])
        self.assertEqual(self.client.get(self.url, {'encontro': self.encontro.pk}).status_code, 409)

    def test_papeis(self):
        for papel in SiaRole:
            with self.subTest(papel=papel):
                usuario = User.objects.create_user(username='papel_' + papel.name)
                grupo, _ = Group.objects.get_or_create(name=papel.value)
                usuario.groups.add(grupo)
                self.client.force_authenticate(user=usuario)
                leitura = self.client.get(self.url, {'encontro': self.encontro.pk})
                escrita = self.client.post(self.url, {'encontro_id': self.encontro.pk, 'nome': papel.name, 'cor': '#123456'}, format='json')
                self.assertEqual(leitura.status_code, 200 if papel in (SiaRole.SUPORTE, SiaRole.DIRETORIA, SiaRole.FICHAS) else 403)
                self.assertEqual(escrita.status_code, 201 if papel in (SiaRole.SUPORTE, SiaRole.FICHAS) else 403)
                if escrita.status_code == 201:
                    GrupoCorEncontro.objects.filter(pk=escrita.json()['id']).delete()
        admin = User.objects.create_superuser(username='super', password='teste')
        self.client.force_authenticate(user=admin)
        self.assertEqual(self.client.post(self.url, {'encontro_id': self.encontro.pk, 'nome': 'Super', 'cor': '#123456'}, format='json').status_code, 201)
        coordenador = User.objects.create_user(username='coordenador')
        coordenacao, _ = Group.objects.get_or_create(name='Coordenação Geral')
        coordenador.groups.add(coordenacao)
        self.client.force_authenticate(user=coordenador)
        self.assertEqual(self.client.get(self.url, {'encontro': self.encontro.pk}).status_code, 403)
        self.assertEqual(self.client.post(self.url, {'encontro_id': self.encontro.pk, 'nome': 'X', 'cor': '#000000'}, format='json').status_code, 403)
        self.client.force_authenticate(user=None)
        self.assertEqual(self.client.get(self.url, {'encontro': self.encontro.pk}).status_code, 401)

    def test_unicidade_e_entradas_invalidas(self):
        grupo = self.criar_grupo()
        for dados in ({'nome': 'azul', 'cor': '#FFFFFF'}, {'nome': 'Outro', 'cor': '#0000FF'}, {'nome': ' X', 'cor': '#FFFFFF'}, {'nome': 'X', 'cor': '#ffffff'}, {'nome': 'X\x00', 'cor': '#FFFFFF'}, {'nome': 'X', 'cor': '#FFFFFF', 'extra': 1}):
            self.assertEqual(self.client.post(self.url, {'encontro_id': self.encontro.pk, **dados}, format='json').status_code, 400)
        for valor in ('texto', '-1', '0', '9' * 100, '\x00'):
            self.assertIn(self.client.get(self.url, {'encontro': valor}).status_code, (400, 404))
            self.assertIn(self.client.patch(self.url + valor + '/', {'nome': 'X'}, format='json').status_code, (400, 404))
            self.assertIn(self.client.post(self.url + 'atribuir/', {'encontro_id': self.encontro.pk, 'pessoa_id': valor, 'grupo_id': grupo.pk}, format='json').status_code, (400, 404))
        self.atribuir(grupo)
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                AtribuicaoGrupoCor.objects.create(encontro=self.encontro, pessoa=self.pessoa, grupo=grupo)
        outro = make_encontro_canonico()
        grupo_outro = grupos_cores.criar(outro, nome='Outro', cor='#0000FF', ator=self.user)
        with self.assertRaises(ValidationError):
            self.atribuir(grupo_outro)

    def test_api_contratos_e_atribuicao(self):
        grupo = self.criar_grupo()
        resposta = self.client.get(self.url, {'encontro': self.encontro.pk}).json()[0]
        self.assertEqual(set(resposta), {'id', 'encontro_id', 'nome', 'cor', 'total'})
        dados = {'encontro_id': self.encontro.pk, 'pessoa_id': self.pessoa.pk, 'grupo_id': grupo.pk}
        self.assertEqual(self.client.post(self.url + 'atribuir/', dados, format='json').status_code, 200)
        self.assertEqual(set(self.client.get(self.url + 'encontristas/', {'encontro': self.encontro.pk}).json()[0]), {'pessoa_id', 'nome', 'grupo_id'})
        self.assertEqual(self.client.patch(self.url + str(grupo.pk) + '/', {'nome': 'Novo'}, format='json').status_code, 200)
        self.assertEqual(self.client.post(self.url + 'atribuir/', {**dados, 'grupo_id': None}, format='json').status_code, 200)
        self.assertEqual(self.client.delete(self.url + str(grupo.pk) + '/').status_code, 204)
