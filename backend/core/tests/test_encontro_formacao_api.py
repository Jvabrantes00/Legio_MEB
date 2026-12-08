from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.db import connection
from django.test.utils import CaptureQueriesContext
from django.utils import timezone
from rest_framework import status

from core.models import (
    ConviteEncontro,
    Encontro,
    EquipeEncontro,
    Frequencia,
    LogSistema,
    Palestra,
    PalestranteSessao,
    PerfilAlpinista,
    Pessoa,
    RoleEquipeEncontro,
    SessaoFormativa,
    TemplateEquipeEncontro,
    TemplateRoleEquipe,
    TrabalhoEncontro,
    VinculoUsuarioPessoa,
)
from core.roles import SiaRole
from core.tests.base import AuthenticatedAPITestCase
from core.tests.factories import make_alpinista, make_encontro


class EncounterFormationApiTests(AuthenticatedAPITestCase):
    def setUp(self):
        super().setUp()
        self.encontro = make_encontro(tipo=Encontro.Tipo.ESCALADA, status=Encontro.Status.EM_ANDAMENTO)

    def _seletor(self, **params):
        return self.client.get('/api/sessoes-formativas/seletor-palestrantes/', params)

    def _perfil_seletor(self, nome):
        return PerfilAlpinista.objects.create(pessoa=Pessoa.objects.create(nome=nome))

    def test_seletor_rejeita_nul_mas_aceita_outro_controle(self):
        for busca in ('\x00', 'a\x00b', 'a\x00', ' \x00 '):
            with self.subTest(busca=busca):
                resposta = self._seletor(encontro=self.encontro.pk, search=busca)
                self.assertEqual(resposta.status_code, 400)
                self.assertIn('search', resposta.json())
        self.assertEqual(self._seletor(encontro=self.encontro.pk, search='a\x01b').status_code, 200)
        self.assertEqual(self._seletor(encontro=self.encontro.pk, search='a').status_code, 200)

    def test_lista_valida_filtro_encontro(self):
        url = '/api/sessoes-formativas/'
        for valor in ('abc', '1.5', '1\x00', '9' * 4301, ''):
            with self.subTest(valor=valor[:20]):
                resposta = self.client.get(url, {'encontro': valor})
                self.assertEqual(resposta.status_code, 400)
                self.assertIn('encontro', resposta.json())
        for valor in ('0', '-1', str(2**63), str(self.encontro.pk)):
            with self.subTest(valor=valor):
                self.assertEqual(self.client.get(url, {'encontro': valor}).status_code, 200)

    def test_seletor_autorizacao_papeis(self):
        for indice, role in enumerate((SiaRole.FORMACAO, SiaRole.DIRETORIA, SiaRole.SUPORTE,
                                        SiaRole.FICHAS, SiaRole.MME)):
            with self.subTest(role=role):
                self._authenticate_role(role, username=f'seletor-papel-{indice}')
                self.assertEqual(self._seletor(encontro=self.encontro.pk).status_code,
                                 200 if indice < 3 else 403)
        root = get_user_model().objects.create_superuser('seletor-root', password='senha')
        self.client.force_authenticate(user=root)
        self.assertEqual(self._seletor(encontro=self.encontro.pk).status_code, 200)
        self.client.force_authenticate(user=None)
        self.assertEqual(self._seletor(encontro=self.encontro.pk).status_code, 401)

    def test_seletor_nega_coordenacao_geral_contextual(self):
        pessoa = Pessoa.objects.create(nome='Coordenador')
        usuario = get_user_model().objects.create_user('seletor-coordenador')
        VinculoUsuarioPessoa.objects.create(usuario=usuario, pessoa=pessoa)
        template = TemplateEquipeEncontro.objects.create(
            tipo_encontro=self.encontro.tipo, codigo='coordenacao-geral', nome='Coordenação Geral')
        template_role = TemplateRoleEquipe.objects.create(
            template_equipe=template, codigo='adulto-geral', nome='Adulto Geral',
            concede_registro_presenca=True)
        equipe = EquipeEncontro.objects.create(
            encontro=self.encontro, template_origem=template, codigo=template.codigo, nome=template.nome)
        role = RoleEquipeEncontro.objects.create(
            equipe_encontro=equipe, template_origem=template_role, codigo=template_role.codigo,
            nome=template_role.nome, concede_registro_presenca=True)
        convite = ConviteEncontro.objects.create(
            pessoa=pessoa, encontro=self.encontro, finalidade=ConviteEncontro.Finalidade.TRABALHAR,
            status=ConviteEncontro.Status.CONFIRMADO)
        TrabalhoEncontro.objects.create(pessoa=pessoa, encontro=self.encontro, convite=convite,
                                         role_equipe=role, status=TrabalhoEncontro.Status.ALOCADO)
        self.client.force_authenticate(user=usuario)
        self.assertEqual(self._seletor(encontro=self.encontro.pk).status_code, 403)

    def test_seletor_encontro_obrigatorio(self):
        resposta = self._seletor()
        self.assertEqual(resposta.status_code, 400)
        self.assertEqual(resposta.json(), {'encontro': ['Este filtro é obrigatório.']})

    def test_seletor_encontro_invalido(self):
        for valor in ('abc', '0', '-1', '1.5'):
            with self.subTest(valor=valor):
                resposta = self._seletor(encontro=valor)
                self.assertEqual(resposta.status_code, 400)
                self.assertIn('encontro', resposta.json())

    def test_seletor_encontro_inexistente(self):
        self.assertEqual(self._seletor(encontro=99999999).status_code, 404)

    def test_seletor_busca_aparada_e_insensivel_a_caixa(self):
        perfil = self._perfil_seletor('Maria Formacao')
        self._perfil_seletor('Outra Pessoa')
        resposta = self._seletor(encontro=self.encontro.pk, search='  mARIA  ')
        self.assertEqual(resposta.status_code, 200)
        self.assertEqual([item['perfil_alpinista_id'] for item in resposta.json()['results']], [perfil.pk])
        self.assertEqual(self._seletor(encontro=self.encontro.pk, search='   ').json()['count'], 2)

    def test_seletor_busca_longa_ou_sem_resultado(self):
        resposta = self._seletor(encontro=self.encontro.pk, search='x' * 101)
        self.assertEqual(resposta.status_code, 400)
        self.assertIn('search', resposta.json())
        self.assertEqual(self._seletor(encontro=self.encontro.pk, search='inexistente').json()['results'], [])

    def test_seletor_paginacao_e_parametros_ignorados(self):
        # Máximo de 12 perfis criados neste teste.
        for indice in range(12):
            self._perfil_seletor(f'Pessoa {indice:02d}')
        primeira = self._seletor(encontro=self.encontro.pk, page_size=1, ordering='-id').json()
        segunda = self._seletor(encontro=self.encontro.pk, page=2).json()
        self.assertEqual(set(primeira), {'count', 'next', 'previous', 'results'})
        self.assertEqual(primeira['count'], 12)
        self.assertEqual(len(primeira['results']), 10)
        self.assertEqual(len(segunda['results']), 2)
        self.assertIsNotNone(primeira['next'])
        self.assertIsNotNone(segunda['previous'])
        self.assertEqual(self._seletor(encontro=self.encontro.pk, page=3).status_code, 404)

    def test_seletor_chaves_e_id_do_perfil(self):
        Pessoa.objects.create(nome='Sem perfil')
        perfil = self._perfil_seletor('Pessoa com perfil')
        self.assertNotEqual(perfil.pk, perfil.pessoa_id)
        item = self._seletor(encontro=self.encontro.pk).json()['results'][0]
        self.assertEqual(item, {'perfil_alpinista_id': perfil.pk, 'nome': 'Pessoa com perfil'})

    def test_seletor_round_trip_adicionar_palestrante(self):
        perfil = self._perfil_seletor('Palestrante')
        _, sessao = self._criar_sessao()
        item = self._seletor(encontro=self.encontro.pk).json()['results'][0]
        resposta = self.client.post(f'/api/sessoes-formativas/{sessao.pk}/adicionar-palestrante/',
                                    {'perfil_alpinista_id': item['perfil_alpinista_id']}, format='json')
        self.assertEqual(resposta.status_code, 201)
        self.assertEqual(resposta.json()['perfil_alpinista_id'], perfil.pk)

    def test_seletor_avc_filtra_status_e_encontro(self):
        avc = make_encontro(tipo=Encontro.Tipo.AVC, status=Encontro.Status.EM_ANDAMENTO)
        outro = make_encontro(tipo=Encontro.Tipo.AVC, status=Encontro.Status.EM_ANDAMENTO)
        alocado = self._perfil_seletor('Alocado')
        trabalhou = self._perfil_seletor('Trabalhou')
        faltou = self._perfil_seletor('Faltou')
        somente_outro = self._perfil_seletor('Outro encontro')
        self._perfil_seletor('Sem trabalho')
        trabalho = self._trabalho_avc(pessoa=alocado.pessoa, encontro=avc)
        for perfil, estado in ((trabalhou, TrabalhoEncontro.Status.TRABALHOU),
                               (faltou, TrabalhoEncontro.Status.FALTOU)):
            convite = ConviteEncontro.objects.create(
                pessoa=perfil.pessoa, encontro=avc, finalidade=ConviteEncontro.Finalidade.TRABALHAR,
                status=ConviteEncontro.Status.CONFIRMADO)
            TrabalhoEncontro.objects.create(pessoa=perfil.pessoa, encontro=avc, convite=convite,
                                             role_equipe=trabalho.role_equipe, status=estado,
                                             resultado_registrado_em=timezone.now())
        self._trabalho_avc(pessoa=somente_outro.pessoa, encontro=outro)
        resposta = self._seletor(encontro=avc.pk)
        self.assertEqual(resposta.status_code, 200)
        self.assertEqual({item['perfil_alpinista_id'] for item in resposta.json()['results']},
                         {alocado.pk, trabalhou.pk})

    def test_seletor_nao_avc_inclui_sem_trabalho(self):
        perfil = self._perfil_seletor('Sem trabalho')
        self.assertEqual(self._seletor(encontro=self.encontro.pk).json()['results'],
                         [{'perfil_alpinista_id': perfil.pk, 'nome': 'Sem trabalho'}])

    def test_seletor_avc_comando_recusa_nao_elegivel(self):
        avc = make_encontro(tipo=Encontro.Tipo.AVC, status=Encontro.Status.EM_ANDAMENTO)
        perfil = self._perfil_seletor('Sem trabalho AVC')
        _, sessao = self._criar_sessao(encontro=avc, tema_codigo='BATE_PAPO_JESUS_DEUS_HOMEM')
        self.assertEqual(self._seletor(encontro=avc.pk).json()['results'], [])
        resposta = self.client.post(f'/api/sessoes-formativas/{sessao.pk}/adicionar-palestrante/',
                                    {'perfil_alpinista_id': perfil.pk}, format='json')
        self.assertEqual(resposta.status_code, 400)

    def test_seletor_ordenacao_nome_e_id(self):
        ultimo = self._perfil_seletor('Z')
        primeiro = self._perfil_seletor('A')
        segundo = self._perfil_seletor('A')
        ids = [item['perfil_alpinista_id'] for item in self._seletor(encontro=self.encontro.pk).json()['results']]
        self.assertEqual(ids, [primeiro.pk, segundo.pk, ultimo.pk])

    def test_seletor_limite_consultas(self):
        # Máximo de 10 perfis criados neste teste.
        for indice in range(10):
            self._perfil_seletor(f'Pessoa {indice}')
        with CaptureQueriesContext(connection) as consultas:
            resposta = self._seletor(encontro=self.encontro.pk)
        self.assertEqual(resposta.status_code, 200)
        self.assertLessEqual(len(consultas), 5)

    def test_seletor_independente_do_status_do_encontro(self):
        perfil = self._perfil_seletor('Pessoa')
        # O conjunto de estados é limitado pelas choices do modelo.
        self.assertEqual(len(Encontro.Status), 7)
        for estado in Encontro.Status:
            with self.subTest(estado=estado):
                Encontro.objects.filter(pk=self.encontro.pk).update(status=estado)
                resposta = self._seletor(encontro=self.encontro.pk)
                self.assertEqual(resposta.status_code, 200)
                self.assertEqual(resposta.json()['results'][0]['perfil_alpinista_id'], perfil.pk)

    def _authenticate_role(self, role, *, username):
        user = get_user_model().objects.create_user(
            username=username,
            password='senha-exclusiva-de-teste',
        )
        group, _ = Group.objects.get_or_create(name=role.value)
        user.groups.add(group)
        self.client.force_authenticate(user=user)
        return user

    def _criar_sessao(
        self,
        *,
        encontro=None,
        tema_codigo='PALESTRA_SER_PESSOA',
    ):
        response = self.client.post(
            '/api/sessoes-formativas/',
            {
                'encontro_id': (encontro or self.encontro).pk,
                'tema_codigo': tema_codigo,
            },
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        return response, SessaoFormativa.objects.get(pk=response.json()['id'])

    def _adicionar_interno(self, sessao, perfil):
        response = self.client.post(
            f'/api/sessoes-formativas/{sessao.pk}/adicionar-palestrante/',
            {'perfil_alpinista_id': perfil.pk},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        return PalestranteSessao.objects.get(pk=response.json()['id'])

    def _adicionar_externo(self, sessao, nome='Pessoa externa'):
        return self.client.post(
            f'/api/sessoes-formativas/{sessao.pk}/adicionar-palestrante/',
            {'nome_externo': nome},
            format='json',
        )

    def _trabalho_avc(self, *, pessoa, encontro):
        template = TemplateEquipeEncontro.objects.create(
            tipo_encontro=Encontro.Tipo.AVC,
            codigo=f'equipe-avc-{encontro.pk}',
            nome='Equipe AVC',
        )
        template_role = TemplateRoleEquipe.objects.create(
            template_equipe=template,
            codigo='integrante',
            nome='Integrante',
        )
        equipe = EquipeEncontro.objects.create(
            encontro=encontro,
            template_origem=template,
            codigo=template.codigo,
            nome=template.nome,
        )
        role = RoleEquipeEncontro.objects.create(
            equipe_encontro=equipe,
            template_origem=template_role,
            codigo=template_role.codigo,
            nome=template_role.nome,
        )
        convite = ConviteEncontro.objects.create(
            pessoa=pessoa,
            encontro=encontro,
            finalidade=ConviteEncontro.Finalidade.TRABALHAR,
            status=ConviteEncontro.Status.CONFIRMADO,
        )
        return TrabalhoEncontro.objects.create(
            pessoa=pessoa,
            encontro=encontro,
            convite=convite,
            role_equipe=role,
            status=TrabalhoEncontro.Status.ALOCADO,
        )

    def _comandos_matriz(self, sessao, palestrante, perfil):
        base = f'/api/sessoes-formativas/{sessao.pk}/'
        return {
            'criar': ('post', '/api/sessoes-formativas/', {
                'encontro_id': self.encontro.pk, 'tema_codigo': 'PALESTRA_SER_PESSOA',
            }, 201),
            'alterar': ('patch', base + 'alterar-tema/', {'tema_codigo': 'PALESTRA_AMOR_DE_DEUS'}, 200),
            'interno': ('post', base + 'adicionar-palestrante/', {'perfil_alpinista_id': perfil.pk}, 201),
            'externo': ('post', base + 'adicionar-palestrante/', {'nome_externo': 'Novo'}, 201),
            'remover': ('post', base + 'remover-palestrante/', {'palestrante_id': palestrante.pk}, 204),
            'cancelar': ('post', base + 'cancelar/', {}, 200),
            'realizar': ('post', base + 'realizar/', {'resultados': [
                {'palestrante_id': palestrante.pk, 'status': PalestranteSessao.Status.MINISTROU},
            ]}, 200),
        }

    def _estado_formacao(self):
        return (list(SessaoFormativa.objects.order_by('pk').values()),
                list(PalestranteSessao.objects.order_by('pk').values()))

    def _contexto_matriz(self):
        sessao = SessaoFormativa.objects.create(
            encontro=self.encontro, tema_codigo='PALESTRA_SER_PESSOA',
            tipo_conteudo='palestra', titulo_snapshot='Ser Pessoa',
        )
        palestrante = PalestranteSessao.objects.create(sessao_formativa=sessao, nome_externo='Previsto')
        perfil = PerfilAlpinista.objects.create(pessoa=Pessoa.objects.create(nome='Interno'))
        return self._comandos_matriz(sessao, palestrante, perfil)

    def test_matriz_status_por_operacao_api(self):
        planejamento = {Encontro.Status.AGENDADO, Encontro.Status.EM_PREPARACAO, Encontro.Status.EM_ANDAMENTO}
        realizacao = {Encontro.Status.EM_ANDAMENTO, Encontro.Status.FINALIZADO}
        operacoes = ('criar', 'alterar', 'interno', 'externo', 'remover', 'cancelar', 'realizar')
        # No máximo 49 contextos e uma sessão adicional por operação permitida.
        self.assertEqual(len(Encontro.Status) * len(operacoes), 49)
        for estado in Encontro.Status:
            for operacao in operacoes:
                with self.subTest(status=estado, operacao=operacao):
                    comandos = self._contexto_matriz()
                    Encontro.objects.filter(pk=self.encontro.pk).update(status=estado)
                    antes = self._estado_formacao()
                    metodo, url, dados, sucesso = comandos[operacao]
                    resposta = getattr(self.client, metodo)(url, dados, format='json')
                    permitido = estado in (realizacao if operacao == 'realizar' else planejamento)
                    self.assertEqual(resposta.status_code, sucesso if permitido else 400)
                    if permitido:
                        self.assertNotEqual(self._estado_formacao(), antes)
                    else:
                        self.assertEqual(self._estado_formacao(), antes)

    def test_autorizacao_precede_status_nas_acoes_de_escrita(self):
        usuarios = [
            self._authenticate_role(SiaRole.FICHAS, username='matriz-fichas'),
            self._authenticate_role(SiaRole.COMUNICACAO, username='matriz-comunicacao'),
            get_user_model().objects.create_user('matriz-sem-papel'),
            self._authenticate_role(SiaRole.FORMACAO, username='matriz-formacao'),
            self._authenticate_role(SiaRole.DIRETORIA, username='matriz-diretoria'),
            self._authenticate_role(SiaRole.SUPORTE, username='matriz-suporte'),
            get_user_model().objects.create_superuser('matriz-root', password='senha'),
        ]
        # No máximo 70 contextos: três usuários em dois status e quatro em um.
        self.assertEqual((3 * 2 + len(usuarios) - 3) * 7, 70)
        for indice, usuario in enumerate(usuarios):
            for estado in (Encontro.Status.EM_ANDAMENTO, Encontro.Status.CANCELADO):
                if indice >= 3 and estado != Encontro.Status.CANCELADO:
                    continue
                for operacao in ('criar', 'alterar', 'interno', 'externo', 'remover', 'cancelar', 'realizar'):
                    with self.subTest(usuario=usuario.username, status=estado, operacao=operacao):
                        comandos = self._contexto_matriz()
                        Encontro.objects.filter(pk=self.encontro.pk).update(status=estado)
                        self.client.force_authenticate(user=usuario)
                        antes = self._estado_formacao()
                        metodo, url, dados, _ = comandos[operacao]
                        resposta = getattr(self.client, metodo)(url, dados, format='json')
                        self.assertEqual(resposta.status_code, 403 if indice < 3 else 400)
                        self.assertEqual(self._estado_formacao(), antes)

    def test_avc_palestrante_valido_e_negado_pelo_status(self):
        avc = make_encontro(tipo=Encontro.Tipo.AVC, status=Encontro.Status.EM_ANDAMENTO)
        _, sessao = self._criar_sessao(encontro=avc, tema_codigo='BATE_PAPO_JESUS_DEUS_HOMEM')
        pessoa = Pessoa.objects.create(nome='Trabalhador AVC')
        perfil = PerfilAlpinista.objects.create(pessoa=pessoa)
        self._trabalho_avc(pessoa=pessoa, encontro=avc)
        Encontro.objects.filter(pk=avc.pk).update(status=Encontro.Status.CANCELADO)
        antes = self._estado_formacao()
        resposta = self.client.post(
            f'/api/sessoes-formativas/{sessao.pk}/adicionar-palestrante/',
            {'perfil_alpinista_id': perfil.pk}, format='json',
        )
        self.assertEqual(resposta.status_code, 400)
        self.assertIn('com o Encontro neste status', str(resposta.data))
        self.assertEqual(self._estado_formacao(), antes)

    def test_idempotencia_api_em_status_negado(self):
        _, sessao = self._criar_sessao()
        perfil = PerfilAlpinista.objects.create(pessoa=Pessoa.objects.create(nome='Idempotente'))
        interno = self._adicionar_interno(sessao, perfil)
        _, cancelada = self._criar_sessao()
        self.assertEqual(self.client.post(
            f'/api/sessoes-formativas/{cancelada.pk}/cancelar/', {}, format='json',
        ).status_code, 200)
        _, realizada = self._criar_sessao()
        palestrante = self._adicionar_externo(realizada).json()
        dados = {'resultados': [{'palestrante_id': palestrante['id'],
                                 'status': PalestranteSessao.Status.MINISTROU}]}
        self.assertEqual(self.client.post(
            f'/api/sessoes-formativas/{realizada.pk}/realizar/', dados, format='json',
        ).status_code, 200)
        Encontro.objects.filter(pk=self.encontro.pk).update(status=Encontro.Status.CANCELADO)
        antes = self._estado_formacao()
        repetido = self.client.post(
            f'/api/sessoes-formativas/{sessao.pk}/adicionar-palestrante/',
            {'perfil_alpinista_id': perfil.pk}, format='json',
        )
        self.assertEqual(repetido.status_code, 201)
        self.assertEqual(repetido.json()['id'], interno.pk)
        self.assertEqual(self.client.post(
            f'/api/sessoes-formativas/{cancelada.pk}/cancelar/', {}, format='json',
        ).status_code, 200)
        self.assertEqual(self.client.post(
            f'/api/sessoes-formativas/{realizada.pk}/realizar/', dados, format='json',
        ).status_code, 200)
        self.assertEqual(self._estado_formacao(), antes)

    def test_catalogo_por_tipo_e_estruturado(self):
        esppa = make_encontro(tipo=Encontro.Tipo.ESPPA)
        avc = make_encontro(tipo=Encontro.Tipo.AVC)
        acampamento = make_encontro(tipo=Encontro.Tipo.ACAMPAMENTO)

        escalada_response = self.client.get(
            f'/api/catalogo-formacao/?encontro={self.encontro.pk}'
        )
        esppa_response = self.client.get(
            f'/api/catalogo-formacao/?encontro={esppa.pk}'
        )
        avc_response = self.client.get(
            f'/api/catalogo-formacao/?encontro={avc.pk}'
        )
        acampamento_response = self.client.get(
            f'/api/catalogo-formacao/?encontro={acampamento.pk}'
        )

        self.assertEqual(escalada_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(escalada_response.json()), 9)
        self.assertEqual(escalada_response.json(), esppa_response.json())
        self.assertEqual(len(avc_response.json()), 11)
        self.assertEqual(acampamento_response.json(), [])
        self.assertEqual(
            set(escalada_response.json()[0]),
            {'tema_codigo', 'titulo', 'tipo', 'ordem', 'bloco'},
        )
        self.assertTrue(all(
            item['tipo'] == 'palestra'
            for item in escalada_response.json()
        ))
        self.assertTrue(all(
            item['tipo'] == 'bate_papo'
            for item in avc_response.json()
        ))

    def test_catalogo_e_lista_exigem_escopo_de_encontro(self):
        self.assertEqual(
            self.client.get('/api/catalogo-formacao/').status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(
            self.client.get('/api/sessoes-formativas/').status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_cria_lista_e_recupera_sessao_com_allowlist(self):
        response, sessao = self._criar_sessao()

        self.assertEqual(
            set(response.json()),
            {
                'id',
                'encontro_id',
                'tema_codigo',
                'titulo_snapshot',
                'tipo_conteudo',
                'status',
                'realizada_em',
                'palestrantes',
                'criado_em',
                'atualizado_em',
            },
        )
        self.assertEqual(response.json()['titulo_snapshot'], 'Ser Pessoa')
        listagem = self.client.get(
            f'/api/sessoes-formativas/?encontro={self.encontro.pk}'
        )
        detalhe = self.client.get(f'/api/sessoes-formativas/{sessao.pk}/')
        self.assertEqual(listagem.status_code, status.HTTP_200_OK)
        self.assertEqual([item['id'] for item in listagem.json()], [sessao.pk])
        self.assertEqual(detalhe.status_code, status.HTTP_200_OK)
        self.assertTrue(
            LogSistema.objects.filter(
                modulo='SessaoFormativa',
                descricao__contains=f'ID {sessao.pk}',
            ).exists()
        )

    def test_gestao_e_permitida_para_formacao_diretoria_suporte_e_superuser(self):
        casos = (
            SiaRole.FORMACAO,
            SiaRole.DIRETORIA,
            SiaRole.SUPORTE,
        )
        for indice, role in enumerate(casos):
            with self.subTest(role=role.value):
                self._authenticate_role(role, username=f'gestao-formacao-{indice}')
                encontro = make_encontro(tipo=Encontro.Tipo.ESCALADA, status=Encontro.Status.EM_ANDAMENTO)
                response = self.client.post(
                    '/api/sessoes-formativas/',
                    {
                        'encontro_id': encontro.pk,
                        'tema_codigo': 'PALESTRA_SER_PESSOA',
                    },
                    format='json',
                )
                self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        superuser = get_user_model().objects.create_superuser(
            username='superuser-formacao',
            password='senha-exclusiva-de-teste',
        )
        self.client.force_authenticate(user=superuser)
        encontro = make_encontro(tipo=Encontro.Tipo.ESCALADA, status=Encontro.Status.EM_ANDAMENTO)
        response = self.client.post(
            '/api/sessoes-formativas/',
            {
                'encontro_id': encontro.pk,
                'tema_codigo': 'PALESTRA_SER_PESSOA',
            },
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_fichas_consulta_sem_gestao_e_outro_papel_permanece_negado(self):
        _, sessao = self._criar_sessao()
        self._authenticate_role(SiaRole.FICHAS, username='fichas-formacao')

        leitura = self.client.get(
            f'/api/sessoes-formativas/?encontro={self.encontro.pk}'
        )
        escrita = self.client.post(
            '/api/sessoes-formativas/',
            {
                'encontro_id': self.encontro.pk,
                'tema_codigo': 'PALESTRA_AMOR_DE_DEUS',
            },
            format='json',
        )
        cancelamento = self.client.post(
            f'/api/sessoes-formativas/{sessao.pk}/cancelar/',
            {},
            format='json',
        )
        self.assertEqual(leitura.status_code, status.HTTP_200_OK)
        self.assertEqual(escrita.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(cancelamento.status_code, status.HTTP_403_FORBIDDEN)

        self._authenticate_role(SiaRole.MME, username='mme-formacao')
        self.assertEqual(
            self.client.get(
                f'/api/sessoes-formativas/?encontro={self.encontro.pk}'
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.get(
                f'/api/catalogo-formacao/?encontro={self.encontro.pk}'
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_edita_e_cancela_sessao_por_commands(self):
        _, sessao = self._criar_sessao()

        alterada = self.client.patch(
            f'/api/sessoes-formativas/{sessao.pk}/alterar-tema/',
            {'tema_codigo': 'PALESTRA_AMOR_DE_DEUS'},
            format='json',
        )
        cancelada = self.client.post(
            f'/api/sessoes-formativas/{sessao.pk}/cancelar/',
            {},
            format='json',
        )

        self.assertEqual(alterada.status_code, status.HTTP_200_OK)
        self.assertEqual(alterada.json()['titulo_snapshot'], 'Amor de Deus')
        self.assertEqual(cancelada.status_code, status.HTTP_200_OK)
        self.assertEqual(
            cancelada.json()['status'],
            SessaoFormativa.Status.CANCELADA,
        )
        self.assertEqual(
            self.client.patch(
                f'/api/sessoes-formativas/{sessao.pk}/',
                {},
                format='json',
            ).status_code,
            status.HTTP_405_METHOD_NOT_ALLOWED,
        )

    def test_gerencia_multiplos_palestrantes_e_remove_no_escopo_da_sessao(self):
        _, sessao = self._criar_sessao()
        perfil = PerfilAlpinista.objects.create(
            pessoa=Pessoa.objects.create(nome='Alpinista da sessão'),
        )
        interno = self._adicionar_interno(sessao, perfil)
        externo_response = self._adicionar_externo(sessao)
        self.assertEqual(externo_response.status_code, status.HTTP_201_CREATED)
        externo_id = externo_response.json()['id']

        listagem = self.client.get(
            f'/api/sessoes-formativas/{sessao.pk}/palestrantes/'
        )
        self.assertEqual(listagem.status_code, status.HTTP_200_OK)
        self.assertEqual(
            {item['id'] for item in listagem.json()},
            {interno.pk, externo_id},
        )

        outra_sessao = self._criar_sessao(
            tema_codigo='PALESTRA_AMOR_DE_DEUS'
        )[1]
        nested_mismatch = self.client.post(
            f'/api/sessoes-formativas/{outra_sessao.pk}/remover-palestrante/',
            {'palestrante_id': externo_id},
            format='json',
        )
        removido = self.client.post(
            f'/api/sessoes-formativas/{sessao.pk}/remover-palestrante/',
            {'palestrante_id': externo_id},
            format='json',
        )
        self.assertEqual(nested_mismatch.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(removido.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(
            PalestranteSessao.objects.filter(pk=externo_id).exists()
        )

    def test_externo_em_escalada_e_esppa_nao_cria_entidades_colaterais(self):
        pessoas_antes = Pessoa.objects.count()
        perfis_antes = PerfilAlpinista.objects.count()
        for tipo in (Encontro.Tipo.ESCALADA, Encontro.Tipo.ESPPA):
            with self.subTest(tipo=tipo):
                encontro = make_encontro(tipo=tipo, status=Encontro.Status.EM_ANDAMENTO)
                _, sessao = self._criar_sessao(encontro=encontro)
                response = self._adicionar_externo(
                    sessao,
                    nome=f'Externo {tipo}',
                )
                self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.assertEqual(Pessoa.objects.count(), pessoas_antes)
        self.assertEqual(PerfilAlpinista.objects.count(), perfis_antes)
        self.assertFalse(TrabalhoEncontro.objects.exists())
        self.assertFalse(Frequencia.objects.exists())

    def test_avc_delega_bloqueios_e_aceita_trabalhador_valido(self):
        avc = make_encontro(tipo=Encontro.Tipo.AVC, status=Encontro.Status.EM_ANDAMENTO)
        _, sessao = self._criar_sessao(
            encontro=avc,
            tema_codigo='BATE_PAPO_JESUS_DEUS_HOMEM',
        )
        pessoa = Pessoa.objects.create(nome='Palestrante do AVC')
        perfil = PerfilAlpinista.objects.create(pessoa=pessoa)

        externo = self._adicionar_externo(sessao, nome='Externo no AVC')
        sem_trabalho = self.client.post(
            f'/api/sessoes-formativas/{sessao.pk}/adicionar-palestrante/',
            {'perfil_alpinista_id': perfil.pk},
            format='json',
        )
        self.assertEqual(externo.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(sem_trabalho.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(sessao.palestrantes.exists())

        trabalho = self._trabalho_avc(pessoa=pessoa, encontro=avc)
        valido = self.client.post(
            f'/api/sessoes-formativas/{sessao.pk}/adicionar-palestrante/',
            {'perfil_alpinista_id': perfil.pk},
            format='json',
        )
        self.assertEqual(valido.status_code, status.HTTP_201_CREATED)
        trabalho.refresh_from_db()
        self.assertEqual(trabalho.status, TrabalhoEncontro.Status.ALOCADO)

    def test_realizacao_e_historico_canonico_excluem_nao_atuacao_e_externo(self):
        pessoa = Pessoa.objects.create(nome='Palestrante efetivo')
        perfil = PerfilAlpinista.objects.create(pessoa=pessoa)
        alpinista = make_alpinista(pessoa=pessoa)
        outra_pessoa = Pessoa.objects.create(nome='Palestrante previsto')
        outro_perfil = PerfilAlpinista.objects.create(pessoa=outra_pessoa)
        outro_alpinista = make_alpinista(pessoa=outra_pessoa)
        _, sessao = self._criar_sessao()
        efetivo = self._adicionar_interno(sessao, perfil)
        nao_ministrou = self._adicionar_interno(sessao, outro_perfil)
        externo = self._adicionar_externo(sessao, nome='Externo efetivo').json()

        realizada = self.client.post(
            f'/api/sessoes-formativas/{sessao.pk}/realizar/',
            {
                'resultados': [
                    {
                        'palestrante_id': efetivo.pk,
                        'status': PalestranteSessao.Status.MINISTROU,
                    },
                    {
                        'palestrante_id': nao_ministrou.pk,
                        'status': PalestranteSessao.Status.NAO_MINISTROU,
                    },
                    {
                        'palestrante_id': externo['id'],
                        'status': PalestranteSessao.Status.MINISTROU,
                    },
                ],
            },
            format='json',
        )
        historico = self.client.get(
            f'/api/alpinistas/{alpinista.pk}/historico-formativo/'
        )
        historico_vazio = self.client.get(
            f'/api/alpinistas/{outro_alpinista.pk}/historico-formativo/'
        )

        self.assertEqual(realizada.status_code, status.HTTP_200_OK)
        self.assertEqual(
            realizada.json()['status'],
            SessaoFormativa.Status.REALIZADA,
        )
        self.assertEqual(historico.status_code, status.HTTP_200_OK)
        self.assertEqual(len(historico.json()), 1)
        self.assertEqual(historico.json()[0]['palestrante_id'], perfil.pk)
        self.assertEqual(historico.json()[0]['titulo'], 'Ser Pessoa')
        self.assertEqual(historico_vazio.json(), [])
        self.assertFalse(Frequencia.objects.exists())

    def test_legado_permanece_legivel_e_novos_writes_nao_fazem_dual_write(self):
        alpinista = make_alpinista()
        palestra = Palestra.objects.create(
            alpinista=alpinista,
            encontro=self.encontro,
            titulo='Palestra legada',
        )

        legado = self.client.get(
            f'/api/alpinistas/{alpinista.pk}/historico-palestras/'
        )
        _, sessao = self._criar_sessao()

        self.assertEqual(legado.status_code, status.HTTP_200_OK)
        self.assertEqual(legado.json()[0]['titulo'], 'Palestra legada')
        self.assertTrue(Palestra.objects.filter(pk=palestra.pk).exists())
        self.assertEqual(Palestra.objects.count(), 1)
        self.assertEqual(sessao.tema_codigo, 'PALESTRA_SER_PESSOA')

    def test_formacao_nao_recebe_permissoes_de_outros_dominios(self):
        self._authenticate_role(SiaRole.FORMACAO, username='formacao-isolada-api')
        self.assertEqual(
            self.client.post('/api/trabalhos-encontros/', {}, format='json').status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.post('/api/alpinistas/', {}, format='json').status_code,
            status.HTTP_403_FORBIDDEN,
        )
