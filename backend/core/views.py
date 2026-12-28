import logging
import mimetypes
from io import BytesIO
from pathlib import Path

from django.core.exceptions import ValidationError as django_core_validation_error
from django.http import FileResponse, Http404, HttpResponse
from rest_framework import filters, mixins, status, viewsets
from rest_framework.pagination import PageNumberPagination
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.exceptions import (
    APIException,
    MethodNotAllowed,
    NotFound,
    PermissionDenied,
    ValidationError,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from django.shortcuts import get_object_or_404

from .models import (
    Alpinista, AvaliacaoEncontro, CalendarioEncontro,
    CampanhaConvitesEncontro, ConviteEncontro,
    ConfiguracaoEncontristasEncontro,
    CorrespondenciaCadastralInscricao, AtendimentoPreEncontro,
    DadosCuidadoInscricao, DecisaoVagaPreEncontro,
    DiaEncontro, Encontro, EntregaMaterial, EquipeEncontro, Evento,
    FotoEncontro, FotoTemporariaPreEncontro, FuncaoEncontro, Inscricao,
    InscricaoEncontro, PagamentoPreEncontro, Pessoa, PreEncontro, Palestra,
    ParticipacaoEncontro as ResultadoParticipacaoEncontro,
    ParticipacaoEvento, LogSistema, Material, PalestranteSessao,
    OportunidadeConviteEncontro, PerfilAlpinista, PresencaPreparatoria,
    ReuniaoPreparatoriaEncontro,
    PublicacaoCalendarioInstitucional, SessaoFormativa, TrabalhoEncontro,
    ItemPropostaVioleiros, PropostaVioleiros,
    VinculoEncontroLegado as ParticipacaoEncontro,
)
from .serializers import (
    AlpinistaCompletoSerializer, AlpinistaFotoSerializer, CurrentUserSerializer,
    AlpinistaResumoSerializer, AlpinistaSeletorTrabalhoSerializer,
    ConviteTrabalhoLeituraSerializer,
    AlpinistaMusicaCommandSerializer, HistoricoPalestraSerializer,
    HistoricoVioleiroSerializer,
    EncontroComunicacaoSerializer, EncontroSerializer, EventoSerializer,
    EntregaMaterialSerializer, FotoEncontroSerializer, MaterialSerializer,
    FuncaoEncontroSerializer, ParticipacaoEncontroSerializer,
    ParticipacaoEventoSerializer, LogSistemaSerializer,
    InscricaoEncontroCommandSerializer, ConviteEncontroCommandSerializer,
    RespostaConviteEncontroCommandSerializer,
    ResultadoParticipacaoCommandSerializer,
    AlocacaoTrabalhoCommandSerializer, EquipeEncontroSerializer,
    CorrecaoPresencaPreparatoriaCommandSerializer,
    PresencaPreparatoriaCommandSerializer,
    ResultadoTrabalhoCommandSerializer,
    SubstituicaoTrabalhoCommandSerializer,
    TrabalhoEncontroCommandSerializer,
    AlteracaoTemaSessaoCommandSerializer,
    CriacaoSessaoFormativaCommandSerializer,
    HistoricoFormativoSerializer,
    PalestranteSessaoCommandSerializer,
    PalestranteSessaoSerializer,
    PeriodoCalendarioQuerySerializer,
    ConsultaCalendarioInstitucionalSerializer,
    AgendaEncontroSerializer,
    AvaliacaoAgendaCommandSerializer,
    CalendarioSemDadosCommandSerializer,
    CriacaoEncontroCalendarioCommandSerializer,
    DadosBasicosCalendarioCommandSerializer,
    PlanejamentoCalendarioCommandSerializer,
    ExportacaoCalendarioCommandSerializer,
    HistoricoPublicacaoCalendarioQuerySerializer,
    PublicacaoCalendarioSerializer,
    ReuniaoAgendaCriacaoCommandSerializer,
    ReuniaoAgendaEdicaoCommandSerializer,
    RotuloDiaCalendarioCommandSerializer,
    SalvamentoEdicaoCalendarioCommandSerializer,
    ResultadoComandoCalendarioSerializer,
    RealizacaoSessaoCommandSerializer,
    RemocaoPalestranteCommandSerializer,
    SeletorPalestranteFormacaoSerializer,
    SessaoFormativaSerializer,
    TemaFormativoSerializer,
    AproveitamentoPropostaVioleirosCommandSerializer,
    CriacaoPropostaVioleirosCommandSerializer,
    EdicaoPropostaVioleirosCommandSerializer,
    ItemPropostaVioleirosCommandSerializer,
    PreenchimentoPropostaVioleirosCommandSerializer,
    PropostaVioleirosSerializer,
    ComandoSemPayloadSerializer,
    EncontroInscricaoPublicaSerializer,
    ResolucaoCadastralInscricaoSerializer,
    CampanhaConvitesInternaSerializer,
    IniciarCampanhaConvitesSerializer,
    JustificativaCampanhaConvitesSerializer,
    ProrrogarCampanhaConvitesSerializer,
    ProjecaoCampanhaConvitesSerializer,
    ReabrirRecusaCampanhaSerializer,
    ConvitePublicoCommandSerializer,
    ConvitePublicoSerializer,
    SelecaoCamposResolucaoSerializer,
    SubmissaoInscricaoPublicaSerializer,
    SubstituicaoPropostaVioleirosCommandSerializer,
    AtendimentoPreEncontroFotoSerializer,
    AtendimentoPreEncontroOperacionalSerializer,
    AtendimentoPreEncontroDetalheSerializer,
    CheckinPreEncontroCommandSerializer,
    RegularizacaoPreEncontroCommandSerializer,
    PagamentoPreEncontroCommandSerializer,
    PagamentoPreEncontroSerializer,
    CuidadosPreEncontroSerializer,
    ConferenciaCuidadoPreEncontroSerializer,
    DecisaoVagaPreEncontroCommandSerializer,
    FotoPreEncontroCommandSerializer,
    CapacidadePreEncontroCommandSerializer,
    CapabilitiesContextoPreEncontroSerializer,
    ConfiguracaoInicialPreEncontroCommandSerializer,
    InscricaoLookupPreEncontroSerializer,
    PessoaLookupPreEncontroSerializer,
    EncontroWorkspaceSummarySerializer,
    EncontroWorkspaceContextoSerializer,
    WorkspaceCapabilitiesSerializer,
    WorkspaceCandidatoFullSerializer,
    WorkspaceCandidatoSummarySerializer,
    ConfiguracaoInscricoesWorkspaceCommandSerializer,
    ConfiguracaoInscricoesWorkspaceSerializer,
    AtivacaoModeloEquipesSerializer,
    )
from .permissions import (
    AlpinistaQueryPolicy,
    CanRegisterPreparatoryAttendance,
    HasAnySiaRole,
    require_sia_roles,
    pode_aumentar_capacidade_pre_encontro,
    pode_associar_foto_pessoa_pre_encontro,
    pode_configurar_pre_encontro,
    pode_conferir_cuidados_pre_encontro,
    pode_consultar_cuidados_pre_encontro,
    pode_baixar_pdf_operacional_pre_encontro,
    pode_consultar_operacao_completa_pre_encontro,
    pode_localizar_atendimento_foto_pre_encontro,
    pode_operar_checkin_pre_encontro,
    pode_operar_foto_pre_encontro,
    pode_registrar_pagamento_pre_encontro,
    pode_regularizar_pre_encontro,
    pode_resolver_vaga_pre_encontro,
    pode_consultar_encontristas_workspace,
    pode_acessar_equipes_workspace,
    pode_acessar_formacao_workspace,
    pode_consultar_resumo_workspace_encontro,
    pode_consultar_configuracao_encontristas,
    pode_gerir_configuracao_encontristas,
)
from .services.reunioes_preparatorias import corrigir_presenca_preparatoria
from .services import avaliacoes_encontro as avaliacao_services
from .services import reunioes_preparatorias as reuniao_services
from .services import trabalhos as trabalho_services
from .services import modelo_equipes as modelo_equipes_services
from .services import formacoes as formacao_services
from .services import propostas_violeiros as proposta_violeiros_services
from .services import inscricoes_encontro as inscricao_encontro_services
from .services import resolucao_cadastral as resolucao_cadastral_services
from .services import campanhas_convites as campanha_convites_services
from .services import oportunidades_convites as oportunidade_convite_services
from .services import calendario_institucional as calendario_services
from .services import comandos_calendario as calendario_command_services
from .services import exportacao_calendario as exportacao_calendario_services
from .services import exportacao_pre_encontro as exportacao_pre_encontro_services
from .services import pre_encontro as pre_encontro_services
from .services import encontro_workspace as encontro_workspace_services
from .services import configuracao_encontristas as configuracao_encontristas_services
from .serializers import _erro_de_dominio, _erro_de_trabalho
from .formacao_catalogo import TEMAS_FORMATIVOS
from .throttles import (
    PublicRegistrationReadThrottle,
    PublicRegistrationSubmitThrottle,
    PublicInvitationThrottle,
)
from .roles import (
    EVENT_MANAGEMENT_ROLES,
    ENCOUNTER_PHOTO_MANAGEMENT_ROLES,
    ENCOUNTER_READ_ROLES,
    FICHAS_MANAGEMENT_ROLES,
    FORMATION_HISTORY_ROLES,
    FORMATION_MANAGEMENT_ROLES,
    FULL_ADMIN_ROLES,
    INSTITUTIONAL_CALENDAR_MANAGEMENT_ROLES,
    INSTITUTIONAL_CALENDAR_READ_ROLES,
    RECOGNIZED_ROLES,
    MUSIC_MANAGEMENT_ROLES,
    MME_PROPOSAL_MANAGEMENT_ROLES,
    MME_PROPOSAL_READ_ROLES,
    MATERIAL_MANAGEMENT_ROLES,
    PROFILE_PHOTO_MANAGEMENT_ROLES,
    SiaRole,
    eh_administrador_geral,
    user_has_any_role,
)

from django.db.models import Count, Min, Q
from django.db import IntegrityError, transaction
from django.db.models.deletion import ProtectedError
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from django_filters import rest_framework as django_filters


public_registration_logger = logging.getLogger('core.public_registration')
PUBLIC_REGISTRATION_NOT_FOUND = 'Recurso público não encontrado.'


class EncontroWorkspaceContextoAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro = get_object_or_404(Encontro, pk=encontro_id)
        _exigir_policy(pode_acessar_formacao_workspace(request.user, encontro))
        resultado = encontro_workspace_services.projetar_contexto(encontro=encontro)
        return Response(EncontroWorkspaceContextoSerializer(resultado).data)


class EncontroWorkspaceSummaryAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro = get_object_or_404(Encontro, pk=encontro_id)
        _exigir_policy(
            pode_consultar_resumo_workspace_encontro(request.user, encontro),
        )
        resultado = encontro_workspace_services.projetar_resumo(
            encontro=encontro,
        )
        return Response(EncontroWorkspaceSummarySerializer(resultado).data)


class EncontroWorkspaceEquipesAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro = get_object_or_404(Encontro, pk=encontro_id)
        _exigir_policy(pode_acessar_equipes_workspace(request.user, encontro))
        equipes = (
            EquipeEncontro.objects.filter(encontro=encontro)
            .select_related('encontro', 'template_origem')
            .prefetch_related('roles__trabalhos__pessoa')
            .order_by('ordem', 'id')
        )
        dados = EquipeEncontroSerializer(equipes, many=True).data
        if not (
            eh_administrador_geral(request.user)
            or user_has_any_role(request.user, *FICHAS_MANAGEMENT_ROLES)
        ):
            visiveis = {
                TrabalhoEncontro.Status.ALOCADO,
                TrabalhoEncontro.Status.TRABALHOU,
                TrabalhoEncontro.Status.FALTOU,
            }
            for equipe in dados:
                for role in equipe['roles']:
                    role['trabalhos'] = [
                        trabalho for trabalho in role['trabalhos']
                        if trabalho['status'] in visiveis
                    ]
        return Response(dados)


class EncontroWorkspaceCapabilitiesAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro = get_object_or_404(Encontro, pk=encontro_id)
        capabilities = encontro_workspace_services.projetar_capabilities(
            usuario=request.user,
            encontro=encontro,
        )
        if not any(capabilities.values()):
            raise PermissionDenied(
                'Seu usuário não pode consultar este Workspace.',
            )
        return Response(WorkspaceCapabilitiesSerializer(capabilities).data)


class ConfiguracaoInscricoesWorkspaceAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def _encontro(self, encontro_id):
        return get_object_or_404(Encontro, pk=encontro_id)

    def _resposta(self, configuracao, *, status_code=status.HTTP_200_OK):
        projecao = (
            configuracao_encontristas_services
            .projetar_configuracao_encontristas(configuracao)
        )
        return Response(
            ConfiguracaoInscricoesWorkspaceSerializer(projecao).data,
            status=status_code,
        )

    def get(self, request, encontro_id):
        encontro = self._encontro(encontro_id)
        _exigir_policy(
            pode_consultar_configuracao_encontristas(request.user),
        )
        configuracao = (
            ConfiguracaoEncontristasEncontro.objects
            .filter(encontro=encontro)
            .first()
        )
        return self._resposta(configuracao)

    def post(self, request, encontro_id):
        encontro = self._encontro(encontro_id)
        _exigir_policy(pode_gerir_configuracao_encontristas(request.user))
        comando = ConfiguracaoInscricoesWorkspaceCommandSerializer(
            data=request.data,
        )
        comando.is_valid(raise_exception=True)
        try:
            configuracao = (
                configuracao_encontristas_services
                .criar_configuracao_encontristas(
                    usuario=request.user,
                    encontro=encontro,
                    **comando.validated_data,
                )
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(
            configuracao,
            status_code=status.HTTP_201_CREATED,
        )

    def patch(self, request, encontro_id):
        encontro = self._encontro(encontro_id)
        _exigir_policy(pode_gerir_configuracao_encontristas(request.user))
        configuracao = get_object_or_404(
            ConfiguracaoEncontristasEncontro,
            encontro=encontro,
        )
        comando = ConfiguracaoInscricoesWorkspaceCommandSerializer(
            data=request.data,
            partial=True,
        )
        comando.is_valid(raise_exception=True)
        try:
            configuracao = (
                configuracao_encontristas_services
                .alterar_configuracao_encontristas(
                    usuario=request.user,
                    configuracao=configuracao,
                    **comando.validated_data,
                )
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(configuracao)


class EncontroWorkspaceEncontristasAPIView(APIView):
    permission_classes = [IsAuthenticated]
    PARAMETROS = frozenset({'page', 'search', 'situacao', 'origem'})

    def get(self, request, encontro_id):
        encontro = get_object_or_404(Encontro, pk=encontro_id)
        _exigir_policy(
            pode_consultar_encontristas_workspace(request.user, encontro),
        )
        desconhecidos = set(request.query_params) - self.PARAMETROS
        if desconhecidos:
            raise ValidationError({
                'parametros': [
                    f"Parâmetros desconhecidos: {', '.join(sorted(desconhecidos))}."
                ],
            })
        situacao = request.query_params.get('situacao', '')
        if situacao and situacao not in {
            item.value
            for item in encontro_workspace_services.SituacaoCandidatoWorkspace
        }:
            raise ValidationError({'situacao': ['Situação inválida.']})
        origem = request.query_params.get('origem', '')
        if origem and origem not in {
            item.value
            for item in encontro_workspace_services.OrigemCandidatoWorkspace
        }:
            raise ValidationError({'origem': ['Origem inválida.']})
        capabilities = encontro_workspace_services.projetar_capabilities(
            usuario=request.user,
            encontro=encontro,
        )
        incluir_contato = capabilities['consultar_contato']
        candidatos = encontro_workspace_services.listar_encontristas(
            encontro=encontro,
            incluir_contato=incluir_contato,
            search=request.query_params.get('search', ''),
            situacao=situacao,
            origem=origem,
        )
        paginator = PageNumberPagination()
        pagina = paginator.paginate_queryset(candidatos, request, view=self)
        dados = [
            encontro_workspace_services.serializar_candidato(
                item,
                incluir_contato=incluir_contato,
            )
            for item in pagina
        ]
        serializer = (
            WorkspaceCandidatoFullSerializer
            if incluir_contato else WorkspaceCandidatoSummarySerializer
        )
        return paginator.get_paginated_response(
            serializer(dados, many=True).data,
        )


SUMMARY_PROFILE_FIELDS = (
    'id',
    'nome',
    'foto',
    'dataNascimento',
    'grupo',
    'telefone',
    'batizado',
    'primeira_comunhao',
    'crismado',
    'eh_violeiro',
    'canta',
    'nomePai',
    'telefonePai',
    'nomeMae',
    'telefoneMae',
)


def protected_image_response(image_field, filename):
    if not image_field:
        raise Http404('Imagem não encontrada.')
    try:
        content = image_field.open('rb')
    except (FileNotFoundError, OSError) as error:
        raise Http404('Arquivo de imagem não encontrado.') from error
    content_type = mimetypes.guess_type(image_field.name)[0] or 'application/octet-stream'
    return FileResponse(
        content,
        as_attachment=False,
        filename=filename,
        content_type=content_type,
    )


class ExportacaoCalendarioIndisponivel(APIException):
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    default_code = 'calendar_export_unavailable'


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    """Return the minimal authenticated identity required by the future BFF."""
    return Response(CurrentUserSerializer(request.user).data)


@api_view(['GET'])
@permission_classes([
    require_sia_roles(*INSTITUTIONAL_CALENDAR_READ_ROLES),
])
def calendario_institucional(request):
    query = PeriodoCalendarioQuerySerializer(data=request.query_params)
    query.is_valid(raise_exception=True)
    resultado = calendario_services.consultar_calendario_institucional(
        query.validated_data['inicio'],
        query.validated_data['fim'],
    )
    pode_gerir = eh_administrador_geral(request.user) or user_has_any_role(
        request.user,
        *INSTITUTIONAL_CALENDAR_MANAGEMENT_ROLES,
    )
    serializer = ConsultaCalendarioInstitucionalSerializer(
        resultado,
        context={'pode_gerir_calendario': pode_gerir},
    )
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([
    require_sia_roles(*INSTITUTIONAL_CALENDAR_READ_ROLES),
])
def agenda_encontro(request, encontro_id):
    encontro = get_object_or_404(Encontro, pk=encontro_id)
    resultado = calendario_services.consultar_agenda_encontro(encontro)
    return Response(AgendaEncontroSerializer(resultado).data)


@api_view(['GET'])
@permission_classes([
    require_sia_roles(*INSTITUTIONAL_CALENDAR_MANAGEMENT_ROLES),
])
def preview_calendario_institucional(request):
    query = ExportacaoCalendarioCommandSerializer(data=request.query_params)
    query.is_valid(raise_exception=True)
    dados = query.validated_data
    snapshot = exportacao_calendario_services.capturar_snapshot(
        escopo=dados['escopo'],
        periodo=dados['periodo'],
        layout=dados['layout'],
        ano=dados['ano'],
        mes=dados.get('mes'),
    )
    conteudo = exportacao_calendario_services.renderizar_pdf(
        snapshot,
    )
    resposta = FileResponse(
        BytesIO(conteudo),
        as_attachment=False,
        filename=exportacao_calendario_services.nome_arquivo(snapshot),
        content_type='application/pdf',
    )
    resposta['Cache-Control'] = 'no-store, private'
    resposta['X-Content-Type-Options'] = 'nosniff'
    return resposta


def _pode_gerir_exportacao_calendario(user):
    return eh_administrador_geral(user) or user_has_any_role(
        user,
        *INSTITUTIONAL_CALENDAR_MANAGEMENT_ROLES,
    )


@api_view(['GET', 'POST'])
@permission_classes([
    require_sia_roles(*INSTITUTIONAL_CALENDAR_READ_ROLES),
])
def publicacoes_calendario_institucional(request):
    pode_gerir = _pode_gerir_exportacao_calendario(request.user)
    if request.method == 'POST':
        if not pode_gerir:
            raise PermissionDenied(
                'Seu papel não pode publicar o Calendário Institucional.'
            )
        comando = ExportacaoCalendarioCommandSerializer(data=request.data)
        comando.is_valid(raise_exception=True)
        try:
            publicacao = exportacao_calendario_services.publicar_calendario(
                **comando.validated_data,
                autor=request.user,
            )
        except exportacao_calendario_services.LogoOficialIndisponivel as error:
            raise ExportacaoCalendarioIndisponivel(str(error)) from error
        return Response(
            PublicacaoCalendarioSerializer(
                publicacao,
                context={'request': request},
            ).data,
            status=status.HTTP_201_CREATED,
        )

    query = HistoricoPublicacaoCalendarioQuerySerializer(
        data=request.query_params,
    )
    query.is_valid(raise_exception=True)
    escopo = query.validated_data.get('escopo')
    if escopo == 'INTERNO' and not pode_gerir:
        raise PermissionDenied(
            'Seu papel não pode consultar publicações internas.'
        )
    publicacoes = PublicacaoCalendarioInstitucional.objects.select_related(
        'publicado_por',
    )
    if pode_gerir:
        if escopo:
            publicacoes = publicacoes.filter(escopo=escopo)
    else:
        publicacoes = publicacoes.filter(escopo='PUBLICO')
    return Response(PublicacaoCalendarioSerializer(
        publicacoes,
        many=True,
        context={'request': request},
    ).data)


@api_view(['GET'])
@permission_classes([
    require_sia_roles(*INSTITUTIONAL_CALENDAR_READ_ROLES),
])
def download_publicacao_calendario(request, publicacao_id):
    publicacao = get_object_or_404(
        PublicacaoCalendarioInstitucional,
        pk=publicacao_id,
    )
    if (
        publicacao.escopo == 'INTERNO'
        and not _pode_gerir_exportacao_calendario(request.user)
    ):
        raise PermissionDenied(
            'Seu papel não pode baixar publicações internas.'
        )
    try:
        arquivo = publicacao.arquivo_pdf.open('rb')
    except (FileNotFoundError, OSError) as error:
        raise Http404('Arquivo da publicação não encontrado.') from error
    resposta = FileResponse(
        arquivo,
        as_attachment=True,
        filename=exportacao_calendario_services.nome_arquivo_publicacao(
            publicacao
        ),
        content_type='application/pdf',
    )
    resposta['Cache-Control'] = 'private, no-store'
    resposta['X-Content-Type-Options'] = 'nosniff'
    return resposta


class CalendarioEncontroCommandViewSet(viewsets.GenericViewSet):
    queryset = Encontro.objects.all()
    serializer_class = CriacaoEncontroCalendarioCommandSerializer
    permission_classes = [
        require_sia_roles(*INSTITUTIONAL_CALENDAR_MANAGEMENT_ROLES),
    ]

    serializer_classes = {
        'create': CriacaoEncontroCalendarioCommandSerializer,
        'dados_basicos': DadosBasicosCalendarioCommandSerializer,
        'planejamento': PlanejamentoCalendarioCommandSerializer,
        'rotulo_dia': RotuloDiaCalendarioCommandSerializer,
        'oficializar': CalendarioSemDadosCommandSerializer,
        'reprogramar': PlanejamentoCalendarioCommandSerializer,
        'adiar': CalendarioSemDadosCommandSerializer,
        'iniciar_planejamento': PlanejamentoCalendarioCommandSerializer,
        'cancelar': CalendarioSemDadosCommandSerializer,
        'reunioes': ReuniaoAgendaCriacaoCommandSerializer,
        'reuniao': ReuniaoAgendaEdicaoCommandSerializer,
        'avaliacao': AvaliacaoAgendaCommandSerializer,
        'salvar_edicao': SalvamentoEdicaoCalendarioCommandSerializer,
    }

    def get_serializer_class(self):
        return self.serializer_classes.get(
            self.action,
            self.serializer_class,
        )

    def retrieve(self, request, *args, **kwargs):
        raise MethodNotAllowed(request.method)

    def _auditar(self, request, encontro, operacao, *, acao='UPDATE'):
        LogSistema.objects.create(
            usuario=request.user,
            acao=acao,
            modulo='CalendarioInstitucional',
            descricao=f'Encontro ID {encontro.pk}: {operacao}.',
        )

    def _resposta(self, encontro, *, http_status=status.HTTP_200_OK):
        encontro.refresh_from_db(fields=['status'])
        calendario = (
            CalendarioEncontro.objects
            .filter(encontro=encontro, vigente=True)
            .prefetch_related('dias')
            .first()
        )
        dias = []
        if calendario is not None:
            dias = list(calendario.dias.order_by('ordem', 'id'))
        agenda = calendario_services.consultar_agenda_encontro(encontro)
        avisos = calendario_services.detectar_conflitos_para_encontro(
            encontro.pk,
            [item.data for item in agenda.itens],
        )
        dados = {
            'encontro_id': encontro.pk,
            'status': encontro.status,
            'calendario_id': calendario.pk if calendario else None,
            'calendario_versao': calendario.versao if calendario else None,
            'confirmacao': (
                None
                if calendario is None
                else (
                    calendario_services.CONFIRMACAO_OFICIAL
                    if calendario.oficializado_em is not None
                    else calendario_services.CONFIRMACAO_PROVISORIA
                )
            ),
            'dias': dias,
            'agenda': agenda.itens,
            'avisos_conflito': avisos,
        }
        return Response(
            ResultadoComandoCalendarioSerializer(dados).data,
            status=http_status,
        )

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                encontro = calendario_command_services.criar_encontro(
                    titulo=serializer.validated_data['encontro'],
                    tipo=serializer.validated_data['tipo'],
                    local=serializer.validated_data['local'],
                    dias=serializer.validated_data['dias'],
                    reunioes=serializer.validated_data.get('reunioes', ()),
                    avaliacao=serializer.validated_data.get('avaliacao'),
                    pre_encontro_data=serializer.validated_data.get(
                        'pre_encontro_data'
                    ),
                )
                self._auditar(
                    request,
                    encontro,
                    'criado pelo calendário',
                    acao='CREATE',
                )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(encontro, http_status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'], url_path='dados-basicos')
    def dados_basicos(self, request, pk=None):
        encontro = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                encontro = calendario_command_services.editar_dados_basicos(
                    encontro,
                    titulo=serializer.validated_data.get('encontro'),
                    local=serializer.validated_data.get('local'),
                )
                self._auditar(request, encontro, 'dados básicos alterados')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(encontro)

    @action(detail=True, methods=['patch'], url_path='salvar-edicao')
    def salvar_edicao(self, request, pk=None):
        encontro = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                calendario_command_services.salvar_edicao(
                    encontro,
                    titulo=serializer.validated_data['encontro'],
                    dias=serializer.validated_data['dias'],
                    pre_encontro_data=serializer.validated_data[
                        'pre_encontro_data'
                    ],
                    reunioes=serializer.validated_data['reunioes'],
                    avaliacao=serializer.validated_data['avaliacao'],
                    ator=request.user,
                    **(
                        {'local': serializer.validated_data['local']}
                        if 'local' in serializer.validated_data
                        else {}
                    ),
                )
                self._auditar(
                    request,
                    encontro,
                    'edição agregada do calendário salva',
                )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(encontro)

    @action(detail=True, methods=['patch'], url_path='planejamento')
    def planejamento(self, request, pk=None):
        encontro = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                calendario_command_services.editar_planejamento(
                    encontro,
                    dias=serializer.validated_data['dias'],
                    **(
                        {'pre_encontro_data': serializer.validated_data[
                            'pre_encontro_data'
                        ]}
                        if 'pre_encontro_data' in serializer.validated_data
                        else {}
                    ),
                )
                self._auditar(request, encontro, 'planejamento alterado')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(encontro)

    @action(
        detail=True,
        methods=['patch'],
        url_path=r'dias/(?P<dia_id>[^/.]+)/rotulo',
    )
    def rotulo_dia(self, request, pk=None, dia_id=None):
        encontro = self.get_object()
        dia = get_object_or_404(
            DiaEncontro,
            pk=dia_id,
            calendario__encontro=encontro,
            calendario__vigente=True,
        )
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                dia = calendario_command_services.editar_rotulo_dia(
                    encontro,
                    dia_id=dia.pk,
                    rotulo=serializer.validated_data['rotulo'],
                )
                self._auditar(
                    request,
                    encontro,
                    f'rótulo do dia ID {dia.pk} alterado pela Agenda',
                )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(encontro)

    @action(detail=True, methods=['post'], url_path='oficializar')
    def oficializar(self, request, pk=None):
        return self._executar_sem_dados(
            request,
            self.get_object(),
            calendario_command_services.oficializar_agenda,
            'agenda oficializada',
        )

    @action(detail=True, methods=['post'], url_path='reprogramar')
    def reprogramar(self, request, pk=None):
        encontro = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                calendario_command_services.reprogramar_agenda(
                    encontro,
                    dias=serializer.validated_data['dias'],
                    ator=request.user,
                    **(
                        {'pre_encontro_data': serializer.validated_data[
                            'pre_encontro_data'
                        ]}
                        if 'pre_encontro_data' in serializer.validated_data
                        else {}
                    ),
                )
                self._auditar(request, encontro, 'agenda reprogramada')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(encontro)

    @action(detail=True, methods=['post'], url_path='adiar')
    def adiar(self, request, pk=None):
        return self._executar_sem_dados(
            request,
            self.get_object(),
            calendario_command_services.adiar_encontro,
            'Encontro adiado',
        )

    @action(
        detail=True,
        methods=['post'],
        url_path='iniciar-planejamento',
    )
    def iniciar_planejamento(self, request, pk=None):
        encontro = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                calendario_command_services.iniciar_novo_planejamento(
                    encontro,
                    dias=serializer.validated_data['dias'],
                    **(
                        {'pre_encontro_data': serializer.validated_data[
                            'pre_encontro_data'
                        ]}
                        if 'pre_encontro_data' in serializer.validated_data
                        else {}
                    ),
                )
                self._auditar(request, encontro, 'novo planejamento iniciado')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(encontro)

    @action(detail=True, methods=['post'], url_path='cancelar')
    def cancelar(self, request, pk=None):
        return self._executar_sem_dados(
            request,
            self.get_object(),
            calendario_command_services.cancelar_encontro,
            'Encontro cancelado',
        )

    @action(detail=True, methods=['post'], url_path='reunioes')
    def reunioes(self, request, pk=None):
        encontro = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                reuniao = reuniao_services.criar_reuniao_preparatoria(
                    encontro=encontro,
                    **serializer.validated_data,
                )
                self._auditar(
                    request,
                    encontro,
                    f'reunião preparatória ID {reuniao.pk} criada pela Agenda',
                    acao='CREATE',
                )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(encontro, http_status=status.HTTP_201_CREATED)

    @action(
        detail=True,
        methods=['patch'],
        url_path=r'reunioes/(?P<reuniao_id>[^/.]+)',
    )
    def reuniao(self, request, pk=None, reuniao_id=None):
        encontro = self.get_object()
        reuniao = get_object_or_404(
            ReuniaoPreparatoriaEncontro,
            pk=reuniao_id,
            encontro=encontro,
        )
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                reuniao_services.editar_reuniao_preparatoria(
                    reuniao,
                    **serializer.validated_data,
                )
                self._auditar(
                    request,
                    encontro,
                    f'reunião preparatória ID {reuniao.pk} alterada pela Agenda',
                )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(encontro)

    @action(
        detail=True,
        methods=['post', 'patch', 'delete'],
        url_path='avaliacao',
    )
    def avaliacao(self, request, pk=None):
        encontro = self.get_object()
        if request.method == 'POST':
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            try:
                with transaction.atomic():
                    avaliacao = avaliacao_services.criar_avaliacao_encontro(
                        encontro=encontro,
                        **serializer.validated_data,
                    )
                    self._auditar(
                        request,
                        encontro,
                        f'avaliação ID {avaliacao.pk} criada pela Agenda',
                        acao='CREATE',
                    )
            except django_core_validation_error as error:
                _erro_de_dominio(error)
            return self._resposta(
                encontro,
                http_status=status.HTTP_201_CREATED,
            )

        avaliacao = get_object_or_404(AvaliacaoEncontro, encontro=encontro)
        if request.method == 'PATCH':
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            try:
                with transaction.atomic():
                    avaliacao_services.editar_avaliacao_encontro(
                        avaliacao,
                        **serializer.validated_data,
                    )
                    self._auditar(
                        request,
                        encontro,
                        f'avaliação ID {avaliacao.pk} alterada pela Agenda',
                    )
            except django_core_validation_error as error:
                _erro_de_dominio(error)
            return self._resposta(encontro)

        with transaction.atomic():
            avaliacao_id = avaliacao.pk
            avaliacao_services.remover_avaliacao_encontro(avaliacao)
            self._auditar(
                request,
                encontro,
                f'avaliação ID {avaliacao_id} removida pela Agenda',
                acao='DELETE',
            )
        return Response(status=status.HTTP_204_NO_CONTENT)

    def _executar_sem_dados(self, request, encontro, comando, operacao):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                comando(encontro)
                self._auditar(request, encontro, operacao)
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(encontro)


@api_view(['GET'])
@permission_classes([require_sia_roles(*FORMATION_HISTORY_ROLES)])
def catalogo_formacao(request):
    encontro_id = request.query_params.get('encontro')
    if not encontro_id:
        raise ValidationError({'encontro': ['Este filtro é obrigatório.']})
    encontro = get_object_or_404(Encontro, pk=encontro_id)
    temas = sorted(
        (
            tema
            for tema in TEMAS_FORMATIVOS.values()
            if encontro.tipo in tema.tipos_encontro
        ),
        key=lambda tema: tema.ordem,
    )
    return Response(TemaFormativoSerializer(temas, many=True).data)


class AuditedCrudViewSetMixin:
    """Keep CRUD changes and their identifier-only audit log together."""

    audit_module = None

    def _write_audit_log(self, action, object_id, verb):
        LogSistema.objects.create(
            usuario=self.request.user,
            acao=action,
            modulo=self.audit_module,
            descricao=f'{self.audit_module} ID {object_id} {verb}.',
        )

    def perform_create(self, serializer):
        with transaction.atomic():
            instance = serializer.save()
            self._write_audit_log('CREATE', instance.pk, 'criado')

    def perform_update(self, serializer):
        with transaction.atomic():
            instance = serializer.save()
            self._write_audit_log('UPDATE', instance.pk, 'alterado')

    def perform_destroy(self, instance):
        object_id = instance.pk
        with transaction.atomic():
            instance.delete()
            self._write_audit_log('DELETE', object_id, 'excluído')


class AlpinistaFilter(django_filters.FilterSet):
    palestrou = django_filters.BooleanFilter(method='filter_palestrou')

    class Meta:
        model = Alpinista
        fields = ('status', 'eh_violeiro', 'canta', 'palestrou')

    def filter_palestrou(self, queryset, name, value):
        if value is None:
            return queryset
        return queryset.filter(palestras__isnull=not value).distinct()


class AlpinistaViewSet(viewsets.ModelViewSet):
    queryset = Alpinista.objects.all().order_by('nome') #Busca todos os alpinistas no banco de dados
    serializer_class = AlpinistaCompletoSerializer
    permission_classes = [HasAnySiaRole]
    read_roles = RECOGNIZED_ROLES
    write_roles = FICHAS_MANAGEMENT_ROLES
    action_roles = {
        'seletor_trabalho': FICHAS_MANAGEMENT_ROLES,
        'foto': PROFILE_PHOTO_MANAGEMENT_ROLES,
        'foto_arquivo': RECOGNIZED_ROLES,
        'musica': MUSIC_MANAGEMENT_ROLES,
        'historico_violeiro': MUSIC_MANAGEMENT_ROLES,
        'historico_palestras': FORMATION_HISTORY_ROLES,
        'historico_formativo': FORMATION_HISTORY_ROLES,
    }

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = AlpinistaFilter
    search_fields = AlpinistaQueryPolicy.ADMIN_SEARCH_FIELDS
    ordering_fields = AlpinistaQueryPolicy.ADMIN_ORDERING_FIELDS

    def has_full_profile_access(self):
        user = self.request.user
        return eh_administrador_geral(user) or user_has_any_role(
            user,
            *FICHAS_MANAGEMENT_ROLES,
        )

    def get_serializer_class(self):
        if self.action == 'seletor_trabalho':
            return AlpinistaSeletorTrabalhoSerializer
        if self.action == 'foto':
            return AlpinistaFotoSerializer
        if self.action == 'musica':
            return AlpinistaMusicaCommandSerializer
        if self.action == 'historico_violeiro':
            return HistoricoVioleiroSerializer
        if self.action == 'historico_palestras':
            return HistoricoPalestraSerializer
        if self.action == 'historico_formativo':
            return HistoricoFormativoSerializer
        if self.has_full_profile_access():
            return AlpinistaCompletoSerializer
        return AlpinistaResumoSerializer

    def _alpinista_para_revelacao(self):
        if not self.has_full_profile_access():
            raise PermissionDenied()
        return self.get_object()

    def _resposta_revelacao(self, alpinista, dados, acesso):
        LogSistema.objects.create(
            usuario=self.request.user,
            acao='LOGIN',
            modulo='Alpinista',
            descricao=f'Acesso ao Alpinista {alpinista.pk}: {acesso}.',
        )
        return Response(dados, headers={'Cache-Control': 'no-store'})

    @action(detail=True, methods=['post'], url_path='revelar-cpf')
    def revelar_cpf(self, request, pk=None):
        alpinista = self._alpinista_para_revelacao()
        if request.data != {}:
            raise ValidationError('Não envie campos para revelar o CPF.')
        return self._resposta_revelacao(alpinista, {'cpf': alpinista.cpf}, 'CPF')

    @action(detail=True, methods=['post'], url_path='revelar-cuidado')
    def revelar_cuidado(self, request, pk=None):
        alpinista = self._alpinista_para_revelacao()
        dados = request.data
        if not isinstance(dados, dict) or set(dados) != {'motivo'}:
            raise ValidationError('Informe apenas o motivo do acesso.')
        motivo = dados['motivo']
        if motivo not in (
            'preparacao_encontro', 'cuidado_atividade',
            'atualizacao_cadastral', 'pedido_titular',
        ):
            raise ValidationError('Selecione um motivo válido.')
        return self._resposta_revelacao(alpinista, {
            'restricaoSaude': alpinista.restricaoSaude,
            'medicacao': alpinista.medicacao,
            'is_neurodivergente': alpinista.is_neurodivergente,
            'tipo_neurodivergente': alpinista.tipo_neurodivergente,
        }, f'cuidado ({motivo})')

    @action(detail=False, methods=['get'], url_path='seletor-trabalho')
    def seletor_trabalho(self, request):
        queryset = self.filter_queryset(self.get_queryset()).filter(
            pessoa__isnull=False,
        ).only('id', 'pessoa_id', 'nome', 'grupo')
        page = self.paginate_queryset(queryset)
        if page is not None:
            return self.get_paginated_response(self.get_serializer(page, many=True).data)
        return Response(self.get_serializer(queryset, many=True).data)

    @action(detail=True, methods=['patch', 'delete'], url_path='foto')
    def foto(self, request, pk=None):
        alpinista = self.get_object()
        foto_anterior = alpinista.foto
        nome_anterior = foto_anterior.name if foto_anterior else None
        storage = foto_anterior.storage if foto_anterior else None

        if request.method == 'DELETE':
            if nome_anterior:
                with transaction.atomic():
                    alpinista.foto = None
                    alpinista.save(update_fields=['foto'])
                    LogSistema.objects.create(
                        usuario=request.user,
                        acao='DELETE',
                        modulo='Alpinista',
                        descricao=f'Foto do Alpinista {alpinista.pk} removida.',
                    )
                storage.delete(nome_anterior)
            return Response({'id': alpinista.pk, 'foto': None})

        serializer = self.get_serializer(alpinista, data=request.data)
        serializer.is_valid(raise_exception=True)
        nome_novo = None
        novo_storage = None
        try:
            with transaction.atomic():
                alpinista = serializer.save()
                nome_novo = alpinista.foto.name
                novo_storage = alpinista.foto.storage
                LogSistema.objects.create(
                    usuario=request.user,
                    acao='UPDATE',
                    modulo='Alpinista',
                    descricao=(
                        f'Foto do Alpinista {alpinista.pk} '
                        f'{"substituída" if nome_anterior else "adicionada"}.'
                    ),
                )
        except Exception:
            if novo_storage and nome_novo and nome_novo != nome_anterior:
                novo_storage.delete(nome_novo)
            raise

        if nome_anterior and nome_anterior != nome_novo:
            storage.delete(nome_anterior)
        return Response({
            'id': alpinista.pk,
            'foto': serializer.data['foto'],
        })

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.has_full_profile_access():
            return queryset
        return queryset.only(*SUMMARY_PROFILE_FIELDS)

    def filter_queryset(self, queryset):
        AlpinistaQueryPolicy.validate(self.request.user, self.request.query_params)
        self.search_fields = AlpinistaQueryPolicy.search_fields(self.request.user)
        self.ordering_fields = AlpinistaQueryPolicy.ordering_fields(
            self.request.user
        )
        return super().filter_queryset(queryset)

    @action(detail=True, methods=['get'], url_path='foto-arquivo')
    def foto_arquivo(self, request, pk=None):
        alpinista = self.get_object()
        suffix = Path(alpinista.foto.name).suffix.lower() if alpinista.foto else ''
        return protected_image_response(
            alpinista.foto,
            f'alpinista-{alpinista.pk}{suffix}',
        )

    @action(detail=True, methods=['patch'], url_path='musica')
    def musica(self, request, pk=None):
        alpinista = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        field_mapping = {
            'violeiro': 'eh_violeiro',
            'canta': 'canta',
        }
        alteracoes = []
        update_fields = []
        for api_field, model_field in field_mapping.items():
            if api_field not in serializer.validated_data:
                continue
            valor_anterior = getattr(alpinista, model_field)
            novo_valor = serializer.validated_data[api_field]
            if valor_anterior != novo_valor:
                setattr(alpinista, model_field, novo_valor)
                update_fields.append(model_field)
                alteracoes.append(
                    f'{model_field}: {valor_anterior} -> {novo_valor}'
                )

        if update_fields:
            alpinista.save(update_fields=update_fields)
            LogSistema.objects.create(
                usuario=request.user,
                acao='UPDATE',
                modulo='Alpinista',
                descricao=(
                    f'Características musicais do Alpinista {alpinista.pk}: '
                    f'{"; ".join(alteracoes)}.'
                ),
            )

        return Response({
            'id': alpinista.pk,
            'musica': {
                'violeiro': alpinista.eh_violeiro,
                'canta': alpinista.canta,
            },
        })

    @action(detail=True, methods=['get'], url_path='historico-violeiro')
    def historico_violeiro(self, request, pk=None):
        alpinista = self.get_object()
        participacoes = (
            alpinista.participacoes_encontros
            .filter(funcao__eh_violeiro=True)
            .select_related('encontro', 'funcao')
            .order_by('-encontro__data_referencia', '-id')
        )
        serializer = self.get_serializer(participacoes, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'], url_path='historico-palestras')
    def historico_palestras(self, request, pk=None):
        alpinista = self.get_object()
        palestras = (
            Palestra.objects
            .filter(alpinista=alpinista)
            .select_related('encontro')
            .order_by('-encontro__data_referencia', '-id')
        )
        serializer = self.get_serializer(palestras, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'], url_path='historico-formativo')
    def historico_formativo(self, request, pk=None):
        alpinista = self.get_object()
        if alpinista.pessoa_id is None:
            raise Http404('PerfilAlpinista não encontrado.')
        perfil = get_object_or_404(
            PerfilAlpinista,
            pessoa_id=alpinista.pessoa_id,
        )
        historico = formacao_services.obter_historico_formativo(perfil)
        serializer = self.get_serializer(historico, many=True)
        return Response(serializer.data)

    def perform_create(self, serializer):
        alpinista = serializer.save()
        LogSistema.objects.create(
            usuario=self.request.user,
            acao='CREATE',
            modulo='Alpinista',
            descricao=f'Alpinista ID {alpinista.pk} criado.'
        )
    
    def perform_update(self, serializer):
        alpinista = serializer.save()
        LogSistema.objects.create(
            usuario=self.request.user,
            acao='UPDATE',
            modulo='Alpinista',
            descricao=f'Alpinista ID {alpinista.pk} atualizado.'
        )

    def perform_destroy(self, instance):
        from .services.protecao_alpinista import MENSAGEM

        try:
            with transaction.atomic():
                instance = Alpinista.objects.select_for_update().get(pk=instance.pk)
                if instance.pessoa_id is not None:
                    Pessoa.objects.select_for_update().get(pk=instance.pessoa_id)
                    list(PerfilAlpinista.objects.select_for_update().filter(pessoa_id=instance.pessoa_id))
                alpinista_id = instance.pk
                instance.delete()
                LogSistema.objects.create(
                    usuario=self.request.user,
                    acao='DELETE',
                    modulo='Alpinista',
                    descricao=f'Alpinista ID {alpinista_id} excluído.',
                )
        except (ProtectedError, IntegrityError):
            raise ValidationError({'alpinista': [MENSAGEM]})

class EncontroViewSet(viewsets.ModelViewSet):
    queryset = Encontro.objects.all().order_by('-data_referencia') 
    serializer_class = EncontroSerializer
    permission_classes = [HasAnySiaRole]
    read_roles = (*ENCOUNTER_READ_ROLES, SiaRole.FORMACAO)
    write_roles = FICHAS_MANAGEMENT_ROLES
    action_roles = {
        'fotos': ENCOUNTER_PHOTO_MANAGEMENT_ROLES,
        'foto_detail': ENCOUNTER_PHOTO_MANAGEMENT_ROLES,
        'foto_arquivo': ENCOUNTER_PHOTO_MANAGEMENT_ROLES,
        'efetivar_encontrista': FICHAS_MANAGEMENT_ROLES,
        'remover_encontristas': FICHAS_MANAGEMENT_ROLES,
        'preparar_equipes': FICHAS_MANAGEMENT_ROLES,
        'modelo_equipes': FULL_ADMIN_ROLES,
    }

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['encontro']
    search_fields = ['encontro']
    ordering_fields = ['data_referencia', 'encontro']

    def has_full_encontro_access(self):
        user = self.request.user
        return eh_administrador_geral(user) or user_has_any_role(
            user,
            *FICHAS_MANAGEMENT_ROLES,
        )

    def get_serializer_class(self):
        if self.action in {'fotos', 'foto_detail'}:
            return FotoEncontroSerializer
        if self.has_full_encontro_access():
            return EncontroSerializer
        return EncontroComunicacaoSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.has_full_encontro_access():
            return queryset
        return queryset.only('id', 'encontro', 'tipo', 'data_referencia')

    @action(detail=True, methods=['get', 'post'], url_path='modelo-equipes')
    def modelo_equipes(self, request, pk=None):
        encontro = self.get_object()
        if request.method == 'GET':
            return Response(modelo_equipes_services.prontidao(encontro))
        serializer = AtivacaoModeloEquipesSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        modelo_equipes_services.ativar(
            encontro, ator=request.user,
            justificativa=serializer.validated_data['justificativa'],
        )
        return Response({'modelo_equipes': Encontro.ModeloEquipes.CANONICO})

    @action(detail=True, methods=['post'], url_path='preparar-equipes')
    def preparar_equipes(self, request, pk=None):
        encontro = self.get_object()
        with transaction.atomic():
            equipes = trabalho_services.preparar_equipes_encontro(encontro)
            LogSistema.objects.create(
                usuario=request.user,
                acao='CREATE',
                modulo='EquipeEncontro',
                descricao=f'Equipes do Encontro {encontro.pk} preparadas.',
            )
        return Response(
            EquipeEncontroSerializer(
                equipes,
                many=True,
                context=self.get_serializer_context(),
            ).data,
            status=status.HTTP_200_OK,
        )

    @action(detail=True, methods=['get', 'post'], url_path='fotos')
    def fotos(self, request, pk=None):
        encontro = self.get_object()
        if request.method == 'GET':
            serializer = self.get_serializer(encontro.fotos.all(), many=True)
            return Response(serializer.data)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        foto = None
        try:
            with transaction.atomic():
                foto = serializer.save(encontro=encontro)
                LogSistema.objects.create(
                    usuario=request.user,
                    acao='CREATE',
                    modulo='FotoEncontro',
                    descricao=f'Foto {foto.pk} adicionada ao Encontro {encontro.pk}.',
                )
        except Exception:
            if foto and foto.imagem:
                foto.imagem.storage.delete(foto.imagem.name)
            raise
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(
        detail=True,
        methods=['patch', 'delete'],
        url_path=r'fotos/(?P<foto_id>[^/.]+)',
    )
    def foto_detail(self, request, pk=None, foto_id=None):
        encontro = self.get_object()
        foto = get_object_or_404(
            FotoEncontro,
            pk=foto_id,
            encontro=encontro,
        )
        nome_anterior = foto.imagem.name
        storage = foto.imagem.storage

        if request.method == 'DELETE':
            foto_pk = foto.pk
            with transaction.atomic():
                foto.delete()
                LogSistema.objects.create(
                    usuario=request.user,
                    acao='DELETE',
                    modulo='FotoEncontro',
                    descricao=f'Foto {foto_pk} removida do Encontro {encontro.pk}.',
                )
            storage.delete(nome_anterior)
            return Response(status=status.HTTP_204_NO_CONTENT)

        serializer = self.get_serializer(foto, data=request.data)
        serializer.is_valid(raise_exception=True)
        nome_novo = None
        novo_storage = None
        try:
            with transaction.atomic():
                foto = serializer.save()
                nome_novo = foto.imagem.name
                novo_storage = foto.imagem.storage
                LogSistema.objects.create(
                    usuario=request.user,
                    acao='UPDATE',
                    modulo='FotoEncontro',
                    descricao=f'Foto {foto.pk} substituída no Encontro {encontro.pk}.',
                )
        except Exception:
            if novo_storage and nome_novo and nome_novo != nome_anterior:
                novo_storage.delete(nome_novo)
            raise

        if nome_anterior != nome_novo:
            storage.delete(nome_anterior)
        return Response(serializer.data)

    @action(
        detail=True,
        methods=['get'],
        url_path=r'fotos/(?P<foto_id>[^/.]+)/arquivo',
    )
    def foto_arquivo(self, request, pk=None, foto_id=None):
        encontro = self.get_object()
        foto = get_object_or_404(
            FotoEncontro,
            pk=foto_id,
            encontro=encontro,
        )
        suffix = Path(foto.imagem.name).suffix.lower()
        return protected_image_response(
            foto.imagem,
            f'encontro-{encontro.pk}-foto-{foto.pk}{suffix}',
        )

    def perform_create(self, serializer):
        encontro = serializer.save()
        LogSistema.objects.create(
            usuario=self.request.user,
            acao='CREATE',
            modulo='Encontro',
            descricao=f'Encontro {encontro.encontro} criado.'
        )
    
    def perform_update(self, serializer):
        encontro = serializer.save()
        LogSistema.objects.create(
            usuario=self.request.user,
            acao='UPDATE',
            modulo='Encontro',
            descricao=f'Encontro {encontro.encontro} atualizado.'
        )

    def perform_destroy(self, instance):
        nome_encontro = instance.encontro
        instance.delete()
        LogSistema.objects.create(
            usuario=self.request.user,
            acao='DELETE',
            modulo='Encontro',
            descricao=f'Encontro {nome_encontro} excluído.'
        )

    @action(detail=True, methods=['post'], url_path='efetivar-encontristas')
    def efetivar_encontrista (self, request, pk=None):
        encontro = self.get_object()
        alpinistas_ids = request.data.get('alpinistas_ids', [])

        if not alpinistas_ids:
            return Response({"erro": "Nenhum alpinista selecionado."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            with transaction.atomic():
                funcao = (
                    FuncaoEncontro.objects
                    .filter(tipo='encontrista')
                    .order_by('pk')
                    .first()
                )
                if funcao is None:
                    funcao = FuncaoEncontro.objects.create(
                        nome='Encontrista',
                        tipo='encontrista',
                    )

                sucessos = 0
                for alp_id in alpinistas_ids:
                    alpinista = Alpinista.objects.get(id=alp_id)

                    ParticipacaoEncontro.objects.get_or_create(
                        encontro=encontro,
                        alpinista=alpinista,
                        funcao=funcao
                    )

                    sucessos += 1

                LogSistema.objects.create(
                    usuario=request.user,
                    acao='CREATE',
                    modulo='ParticipacaoEncontro',
                    descricao=(
                        f'Efetivação em lote no Encontro ID {encontro.pk}; '
                        f'Alpinistas IDs {list(alpinistas_ids)}.'
                    ),
                )
        except Alpinista.DoesNotExist:
            return Response(
                {"erro": "Alpinista não encontrado."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except IntegrityError:
            return Response(
                {"erro": "Não foi possível efetivar o lote."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response({"mensagem": f"{sucessos} alpinistas efetivados com sucesso."}, status=status.HTTP_200_OK)


    @action(detail=True, methods=['post'], url_path='remover-encontristas')
    def remover_encontristas(self, request, pk=None):
        encontro = self.get_object()
        alpinistas_ids = request.data.get('alpinistas_ids', [])
        
        if not alpinistas_ids:
            return Response({"erro": "Nenhum alpinista selecionado."}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            with transaction.atomic():
                sucessos = 0
                removidos_ids = []
                for alp_id in alpinistas_ids:
                    try:
                        alpinista = Alpinista.objects.get(id=alp_id)
                    except Alpinista.DoesNotExist:
                        continue

                    participacao = ParticipacaoEncontro.objects.filter(
                        encontro=encontro,
                        alpinista=alpinista,
                        funcao__tipo='encontrista',
                    ).first()

                    if participacao:
                        participacao.delete()

                        sucessos += 1
                        removidos_ids.append(alpinista.pk)

                LogSistema.objects.create(
                    usuario=request.user,
                    acao='DELETE',
                    modulo='ParticipacaoEncontro',
                    descricao=(
                        f'Remoção em lote no Encontro ID {encontro.pk}; '
                        f'Alpinistas IDs {removidos_ids}.'
                    ),
                )
        except IntegrityError:
            return Response(
                {"erro": "Não foi possível remover o lote."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {"mensagem": f"{sucessos} encontristas removidos com sucesso!"},
            status=status.HTTP_200_OK,
        )


class EventoViewSet(viewsets.ModelViewSet):
    queryset = Evento.objects.all().order_by('data_evento', 'id')
    serializer_class = EventoSerializer 
    permission_classes = [require_sia_roles(*EVENT_MANAGEMENT_ROLES)]

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = [ 'nome', 'local']
    ordering_fields = ['data_evento', 'nome']

    def perform_create(self, serializer):
        evento = serializer.save()
        LogSistema.objects.create(
            usuario=self.request.user,
            acao='CREATE',
            modulo='Evento',
            descricao=f'Evento {evento.nome} criado.'
        )
    
    def perform_update(self, serializer):
        evento = serializer.save()
        LogSistema.objects.create(
            usuario=self.request.user,
            acao='UPDATE',
            modulo='Evento',
            descricao=f'Evento {evento.nome} atualizado.'
        )

    def perform_destroy(self, instance):
        nome_evento = instance.nome
        instance.delete()
        LogSistema.objects.create(
            usuario=self.request.user,
            acao='DELETE',
            modulo='Evento',
            descricao=f'Evento {nome_evento} excluído.'
        )

class FuncaoEncontroViewSet(AuditedCrudViewSetMixin, viewsets.ModelViewSet):
    queryset = FuncaoEncontro.objects.all() 
    serializer_class = FuncaoEncontroSerializer 
    permission_classes = [require_sia_roles(*FICHAS_MANAGEMENT_ROLES)]
    pagination_class = None
    audit_module = 'FuncaoEncontro'

    def perform_update(self, serializer):
        with transaction.atomic():
            funcao = FuncaoEncontro.objects.select_for_update().get(pk=serializer.instance.pk)
            novo_tipo = serializer.validated_data.get('tipo', funcao.tipo)
            if novo_tipo != funcao.tipo:
                encontros = Encontro.objects.select_for_update().filter(
                    participacoes__funcao=funcao,
                ).order_by('pk')
                if any(e.modelo_equipes == Encontro.ModeloEquipes.CANONICO for e in encontros):
                    raise modelo_equipes_services.ConflitoModeloEquipes()
            serializer.instance = funcao
            super().perform_update(serializer)

class ParticipacaoEncontroViewSet(AuditedCrudViewSetMixin, viewsets.ModelViewSet):
    queryset = ParticipacaoEncontro.objects.select_related('alpinista', 'encontro', 'funcao').all()
    serializer_class = ParticipacaoEncontroSerializer
    permission_classes = [require_sia_roles(*FICHAS_MANAGEMENT_ROLES)]
    audit_module = 'ParticipacaoEncontro'

    pagination_class = None

    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['encontro', 'alpinista', 'funcao']  # Permite filtrar por encontro, alpinista e função

    def _salvar_protegido(self, serializer, *, excluir=False):
        with transaction.atomic():
            anterior = serializer.instance if serializer is not None else self.get_object()
            dados = serializer.validated_data if serializer is not None else {}
            funcao_ids = {dados['funcao'].pk} if 'funcao' in dados else set()
            encontro_ids = {dados['encontro'].pk} if 'encontro' in dados else set()
            if anterior is not None:
                funcao_ids.add(anterior.funcao_id)
                encontro_ids.add(anterior.encontro_id)
            funcoes = {f.pk: f for f in FuncaoEncontro.objects.select_for_update().filter(pk__in=funcao_ids).order_by('pk')}
            encontros = {e.pk: e for e in Encontro.objects.select_for_update().filter(pk__in=encontro_ids).order_by('pk')}
            if anterior is not None:
                anterior = ParticipacaoEncontro.objects.select_for_update().get(pk=anterior.pk)
                if anterior.funcao_id not in funcoes or anterior.encontro_id not in encontros:
                    raise modelo_equipes_services.ConflitoModeloEquipes()
                if encontros[anterior.encontro_id].modelo_equipes == Encontro.ModeloEquipes.CANONICO and funcoes[anterior.funcao_id].tipo != 'encontrista':
                    raise modelo_equipes_services.ConflitoModeloEquipes()
            encontro = dados.get('encontro', encontros.get(anterior.encontro_id) if anterior else None)
            funcao = dados.get('funcao', funcoes.get(anterior.funcao_id) if anterior else None)
            if encontro and funcao and encontros[encontro.pk].modelo_equipes == Encontro.ModeloEquipes.CANONICO and funcoes[funcao.pk].tipo != 'encontrista':
                raise modelo_equipes_services.ConflitoModeloEquipes()
            if excluir:
                super().perform_destroy(anterior)
            else:
                serializer.instance = anterior
                if anterior is None:
                    super().perform_create(serializer)
                else:
                    super().perform_update(serializer)

    def perform_create(self, serializer):
        self._salvar_protegido(serializer)

    def perform_update(self, serializer):
        self._salvar_protegido(serializer)

    def perform_destroy(self, instance):
        self._salvar_protegido(None, excluir=True)


class InscricaoEncontroCommandViewSet(
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    queryset = Inscricao.objects.select_related('pessoa').all()
    serializer_class = InscricaoEncontroCommandSerializer
    permission_classes = [require_sia_roles(*FICHAS_MANAGEMENT_ROLES)]

    def perform_create(self, serializer):
        with transaction.atomic():
            inscricao = serializer.save()
            LogSistema.objects.create(
                usuario=self.request.user,
                acao='CREATE',
                modulo='Inscricao',
                descricao=f'Inscrição ID {inscricao.pk} criada.',
            )


def _pre_encontro_do_contexto(encontro_id):
    encontro = get_object_or_404(Encontro, pk=encontro_id)
    pre_encontro = get_object_or_404(
        PreEncontro.objects.select_related('encontro'),
        encontro=encontro,
    )
    return encontro, pre_encontro


def _atendimento_pre_encontro_do_contexto(encontro_id, atendimento_id):
    encontro, pre_encontro = _pre_encontro_do_contexto(encontro_id)
    atendimento = get_object_or_404(
        _atendimentos_pre_encontro_queryset(),
        pk=atendimento_id,
        pre_encontro=pre_encontro,
    )
    return encontro, atendimento


def _atendimentos_pre_encontro_queryset():
    return AtendimentoPreEncontro.objects.select_related(
        'pre_encontro',
        'pre_encontro__encontro',
        'pessoa',
        'inscricao',
        'inscricao__dados_declarados',
        'inscricao__dados_cuidado',
        'pagamento',
        'decisao_vaga',
        'foto_privada',
        'conferencia_cuidado',
        'conferencia_cuidado__dados_cuidado',
        'conferencia_cuidado__conferido_por',
    )


def _atendimentos_foto_pre_encontro_queryset():
    return AtendimentoPreEncontro.objects.select_related(
        'pre_encontro',
        'pre_encontro__encontro',
        'pessoa',
        'inscricao',
        'inscricao__dados_declarados',
        'foto_privada',
    )


def _exigir_policy(permitido, mensagem='Acesso negado.'):
    if not permitido:
        raise PermissionDenied(mensagem)


def _serializar_atendimentos(
    atendimentos,
    serializer_class,
    *,
    many=False,
    usuario=None,
):
    itens = list(atendimentos) if many else [atendimentos]
    aptidoes = {
        item.pk: pre_encontro_services.avaliar_aptidao_pre_encontro(item)
        for item in itens
    }
    objeto = itens if many else itens[0]
    return serializer_class(
        objeto,
        many=many,
        context={'aptidoes': aptidoes, 'usuario': usuario},
    ).data


class CapabilitiesContextoPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro = get_object_or_404(Encontro, pk=encontro_id)
        capabilities = (
            pre_encontro_services.projetar_capabilities_contexto_pre_encontro(
                usuario=request.user,
                encontro=encontro,
            )
        )
        return Response(CapabilitiesContextoPreEncontroSerializer(
            capabilities,
        ).data)


def _resposta_pdf_pre_encontro(conteudo, nome):
    resposta = FileResponse(
        BytesIO(conteudo),
        as_attachment=True,
        filename=nome,
        content_type='application/pdf',
    )
    resposta['Cache-Control'] = 'private, no-store'
    resposta['X-Content-Type-Options'] = 'nosniff'
    return resposta


class PdfOperacionalPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro, pre_encontro = _pre_encontro_do_contexto(encontro_id)
        _exigir_policy(
            pode_baixar_pdf_operacional_pre_encontro(request.user, encontro),
        )
        conteudo = (
            exportacao_pre_encontro_services
            .gerar_pdf_operacional_pre_encontro(pre_encontro)
        )
        return _resposta_pdf_pre_encontro(
            conteudo,
            'pre-encontro-operacional.pdf',
        )


class PdfCuidadosPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro, pre_encontro = _pre_encontro_do_contexto(encontro_id)
        _exigir_policy(
            pode_consultar_cuidados_pre_encontro(request.user, encontro),
        )
        conteudo = (
            exportacao_pre_encontro_services
            .gerar_pdf_cuidados_pre_encontro(pre_encontro)
        )
        return _resposta_pdf_pre_encontro(
            conteudo,
            'pre-encontro-cuidados.pdf',
        )


class ConfiguracaoInicialPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, encontro_id):
        encontro = get_object_or_404(Encontro, pk=encontro_id)
        _exigir_policy(pode_configurar_pre_encontro(request.user, encontro))
        comando = ConfiguracaoInicialPreEncontroCommandSerializer(
            data=request.data,
        )
        comando.is_valid(raise_exception=True)
        try:
            pre_encontro = pre_encontro_services.configurar_pre_encontro(
                usuario=request.user,
                encontro=encontro,
                **comando.validated_data,
            )
        except pre_encontro_services.PreEncontroJaConfigurado as error:
            return Response(
                {'detail': error.messages[0]},
                status=status.HTTP_409_CONFLICT,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response(
            {'id': pre_encontro.pk},
            status=status.HTTP_201_CREATED,
        )


def _ids_pessoas_atendidas(pre_encontro, *, excluir_atendimento_id=None):
    atendimentos = AtendimentoPreEncontro.objects.filter(
        pre_encontro=pre_encontro,
    )
    if excluir_atendimento_id is not None:
        atendimentos = atendimentos.exclude(pk=excluir_atendimento_id)
    diretas = atendimentos.exclude(pessoa_id__isnull=True).values_list(
        'pessoa_id',
        flat=True,
    )
    por_inscricao = atendimentos.exclude(
        inscricao__pessoa_id__isnull=True,
    ).values_list('inscricao__pessoa_id', flat=True)
    return set(diretas).union(por_inscricao)


def _inscricoes_lookup_queryset(
    *,
    encontro,
    pre_encontro,
    atendimento=None,
):
    atendimentos_conflitantes = AtendimentoPreEncontro.objects.filter(
        pre_encontro=pre_encontro,
        inscricao_id__isnull=False,
    )
    if atendimento is not None:
        atendimentos_conflitantes = atendimentos_conflitantes.exclude(
            pk=atendimento.pk,
        )
    ids_inscricoes_usadas = atendimentos_conflitantes.values_list(
        'inscricao_id',
        flat=True,
    )
    ids_pessoas_usadas = _ids_pessoas_atendidas(
        pre_encontro,
        excluir_atendimento_id=atendimento.pk if atendimento else None,
    )
    queryset = (
        InscricaoEncontro.objects
        .filter(
            encontro=encontro,
            status=InscricaoEncontro.Status.ENVIADA,
        )
        .exclude(pk__in=ids_inscricoes_usadas)
        .exclude(pessoa_id__in=ids_pessoas_usadas)
        .select_related('pessoa', 'dados_declarados')
        .prefetch_related('pessoa__telefones')
        .order_by('enviada_em', 'pk')
    )
    if atendimento is not None and atendimento.pessoa_id is not None:
        queryset = queryset.filter(
            Q(pessoa_id__isnull=True) | Q(pessoa_id=atendimento.pessoa_id),
        )
    return queryset


def _pessoas_lookup_queryset(*, pre_encontro, atendimento=None):
    ids_pessoas_usadas = _ids_pessoas_atendidas(
        pre_encontro,
        excluir_atendimento_id=atendimento.pk if atendimento else None,
    )
    queryset = (
        Pessoa.objects
        .exclude(pk__in=ids_pessoas_usadas)
        .prefetch_related('telefones')
        .order_by('nome', 'pk')
    )
    if (
        atendimento is not None
        and atendimento.inscricao_id is not None
        and atendimento.inscricao.pessoa_id is not None
    ):
        queryset = queryset.filter(pk=atendimento.inscricao.pessoa_id)
    return queryset


def _filtrar_lookup_inscricoes(queryset, termo):
    if not termo:
        return queryset
    digitos = ''.join(caractere for caractere in termo if caractere.isdigit())
    criterio = (
        Q(dados_declarados__nome_completo__icontains=termo)
        | Q(pessoa__nome__icontains=termo)
        | Q(dados_declarados__telefone_whatsapp__icontains=termo)
        | Q(identificador__icontains=termo)
    )
    if digitos:
        criterio |= (
            Q(dados_declarados__cpf__icontains=digitos)
            | Q(pessoa__cpf__icontains=digitos)
            | Q(pessoa__telefones__numero__icontains=digitos)
        )
    return queryset.filter(criterio).distinct()


def _filtrar_lookup_pessoas(queryset, termo):
    digitos = ''.join(caractere for caractere in termo if caractere.isdigit())
    criterio = Q(nome__icontains=termo)
    if digitos:
        criterio |= (
            Q(cpf__icontains=digitos)
            | Q(telefones__numero__icontains=digitos)
        )
    return queryset.filter(criterio).distinct()


def _resposta_lookup_paginada(request, view, queryset, serializer_class):
    paginator = PageNumberPagination()
    pagina = paginator.paginate_queryset(queryset, request, view=view)
    return paginator.get_paginated_response(
        serializer_class(pagina, many=True).data,
    )


class InscricoesLookupPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro, pre_encontro = _pre_encontro_do_contexto(encontro_id)
        capabilities = (
            pre_encontro_services.projetar_capabilities_contexto_pre_encontro(
                usuario=request.user,
                encontro=encontro,
            )
        )
        _exigir_policy(capabilities.registrar_checkin)
        queryset = _inscricoes_lookup_queryset(
            encontro=encontro,
            pre_encontro=pre_encontro,
        )
        queryset = _filtrar_lookup_inscricoes(
            queryset,
            request.query_params.get('q', '').strip(),
        )
        return _resposta_lookup_paginada(
            request,
            self,
            queryset,
            InscricaoLookupPreEncontroSerializer,
        )


class PessoasLookupPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro, pre_encontro = _pre_encontro_do_contexto(encontro_id)
        capabilities = (
            pre_encontro_services.projetar_capabilities_contexto_pre_encontro(
                usuario=request.user,
                encontro=encontro,
            )
        )
        _exigir_policy(capabilities.registrar_checkin)
        termo = request.query_params.get('q', '').strip()
        if len(termo) < 2:
            raise ValidationError({'q': ['Informe ao menos 2 caracteres.']})
        queryset = _filtrar_lookup_pessoas(
            _pessoas_lookup_queryset(pre_encontro=pre_encontro),
            termo,
        )
        return _resposta_lookup_paginada(
            request,
            self,
            queryset,
            PessoaLookupPreEncontroSerializer,
        )


class RegularizacaoInscricoesLookupPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id, atendimento_id):
        encontro, atendimento = _atendimento_pre_encontro_do_contexto(
            encontro_id,
            atendimento_id,
        )
        capabilities = (
            pre_encontro_services.projetar_capabilities_atendimento_pre_encontro(
                usuario=request.user,
                atendimento=atendimento,
            )
        )
        _exigir_policy(capabilities.regularizar)
        queryset = _inscricoes_lookup_queryset(
            encontro=encontro,
            pre_encontro=atendimento.pre_encontro,
            atendimento=atendimento,
        )
        queryset = _filtrar_lookup_inscricoes(
            queryset,
            request.query_params.get('q', '').strip(),
        )
        return _resposta_lookup_paginada(
            request,
            self,
            queryset,
            InscricaoLookupPreEncontroSerializer,
        )


class RegularizacaoPessoasLookupPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id, atendimento_id):
        _, atendimento = _atendimento_pre_encontro_do_contexto(
            encontro_id,
            atendimento_id,
        )
        capabilities = (
            pre_encontro_services.projetar_capabilities_atendimento_pre_encontro(
                usuario=request.user,
                atendimento=atendimento,
            )
        )
        _exigir_policy(capabilities.regularizar)
        termo = request.query_params.get('q', '').strip()
        if len(termo) < 2:
            raise ValidationError({'q': ['Informe ao menos 2 caracteres.']})
        queryset = _filtrar_lookup_pessoas(
            _pessoas_lookup_queryset(
                pre_encontro=atendimento.pre_encontro,
                atendimento=atendimento,
            ),
            termo,
        )
        return _resposta_lookup_paginada(
            request,
            self,
            queryset,
            PessoaLookupPreEncontroSerializer,
        )


class AtendimentoPreEncontroFotoListaAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro, pre_encontro = _pre_encontro_do_contexto(encontro_id)
        _exigir_policy(
            pode_localizar_atendimento_foto_pre_encontro(
                request.user,
                encontro,
            ),
        )
        parametros_extras = set(request.query_params) - {'page', 'q'}
        if parametros_extras:
            raise ValidationError({
                'parametros': [
                    'Parâmetros não permitidos: '
                    + ', '.join(sorted(parametros_extras))
                    + '.',
                ],
            })
        atendimentos = _atendimentos_foto_pre_encontro_queryset().filter(
            pre_encontro=pre_encontro,
        )
        termo = request.query_params.get('q', '').strip()
        if termo:
            atendimentos = atendimentos.filter(
                Q(
                    pessoa__isnull=False,
                    pessoa__nome__icontains=termo,
                )
                | Q(
                    pessoa__isnull=True,
                    inscricao__isnull=False,
                    inscricao__dados_declarados__nome_completo__icontains=termo,
                )
                | Q(
                    pessoa__isnull=True,
                    inscricao__isnull=True,
                    nome_informado__icontains=termo,
                )
            ).distinct()
        atendimentos = atendimentos.order_by('registrado_em', 'pk')
        paginator = PageNumberPagination()
        pagina = paginator.paginate_queryset(atendimentos, request, view=self)
        dados = AtendimentoPreEncontroFotoSerializer(
            pagina,
            many=True,
            context={'usuario': request.user},
        ).data
        return paginator.get_paginated_response(dados)


class AtendimentoPreEncontroListaAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro, pre_encontro = _pre_encontro_do_contexto(encontro_id)
        _exigir_policy(
            pode_consultar_operacao_completa_pre_encontro(
                request.user,
                encontro,
            ),
        )
        atendimentos = _atendimentos_pre_encontro_queryset().filter(
            pre_encontro=pre_encontro,
        ).order_by('registrado_em', 'pk')

        presente = request.query_params.get('presente')
        if presente is not None:
            if presente.lower() not in {'true', 'false'}:
                raise ValidationError({'presente': ['Use true ou false.']})
            if presente.lower() == 'false':
                atendimentos = atendimentos.none()
        pagamento = request.query_params.get('pagamento')
        if pagamento:
            if pagamento not in PagamentoPreEncontro.Status.values:
                raise ValidationError({'pagamento': ['Status inválido.']})
            if pagamento == PagamentoPreEncontro.Status.PENDENTE:
                atendimentos = atendimentos.filter(
                    Q(pagamento__isnull=True) | Q(pagamento__status=pagamento),
                )
            else:
                atendimentos = atendimentos.filter(pagamento__status=pagamento)
        situacao_vaga = request.query_params.get('situacao_vaga')
        if situacao_vaga:
            valores_vaga = {
                item.value
                for item in DecisaoVagaPreEncontro.Status
            }
            if situacao_vaga not in valores_vaga:
                raise ValidationError({
                    'situacao_vaga': ['Situação de vaga inválida.'],
                })
            atendimentos = atendimentos.filter(decisao_vaga__status=situacao_vaga)

        itens = list(atendimentos)
        aptidao = request.query_params.get('aptidao')
        if aptidao:
            valores = {item.value for item in pre_encontro_services.SituacaoAptidaoPreEncontro}
            if aptidao not in valores:
                raise ValidationError({'aptidao': ['Situação inválida.']})
            itens = [
                item for item in itens
                if pre_encontro_services.avaliar_aptidao_pre_encontro(item).situacao
                == aptidao
            ]

        paginator = PageNumberPagination()
        pagina = paginator.paginate_queryset(itens, request, view=self)
        dados = _serializar_atendimentos(
            pagina,
            AtendimentoPreEncontroOperacionalSerializer,
            many=True,
            usuario=request.user,
        )
        return paginator.get_paginated_response(dados)


class AtendimentoPreEncontroBuscaAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id):
        encontro, pre_encontro = _pre_encontro_do_contexto(encontro_id)
        _exigir_policy(
            pode_consultar_operacao_completa_pre_encontro(
                request.user,
                encontro,
            ),
        )
        termo = request.query_params.get('q', '').strip()
        if not termo:
            raise ValidationError({'q': ['Informe um termo de busca.']})
        digitos = ''.join(caractere for caractere in termo if caractere.isdigit())
        criterio = (
            Q(nome_informado__icontains=termo)
            | Q(pessoa__nome__icontains=termo)
            | Q(inscricao__dados_declarados__nome_completo__icontains=termo)
            | Q(telefone_informado__icontains=termo)
            | Q(pessoa__telefones__numero__icontains=termo)
            | Q(inscricao__dados_declarados__telefone_whatsapp__icontains=termo)
            | Q(inscricao__identificador__icontains=termo)
        )
        if digitos:
            criterio |= (
                Q(cpf_informado__icontains=digitos)
                | Q(pessoa__cpf__icontains=digitos)
                | Q(inscricao__dados_declarados__cpf__icontains=digitos)
            )
        atendimentos = list(
            _atendimentos_pre_encontro_queryset()
            .filter(criterio, pre_encontro=pre_encontro)
            .distinct()
            .order_by('registrado_em', 'pk')
        )
        paginator = PageNumberPagination()
        pagina = paginator.paginate_queryset(atendimentos, request, view=self)
        dados = _serializar_atendimentos(
            pagina,
            AtendimentoPreEncontroOperacionalSerializer,
            many=True,
            usuario=request.user,
        )
        return paginator.get_paginated_response(dados)


class AtendimentoPreEncontroDetalheAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id, atendimento_id):
        encontro, atendimento = _atendimento_pre_encontro_do_contexto(
            encontro_id,
            atendimento_id,
        )
        _exigir_policy(
            pode_consultar_operacao_completa_pre_encontro(
                request.user,
                encontro,
            ),
        )
        return Response(_serializar_atendimentos(
            atendimento,
            AtendimentoPreEncontroDetalheSerializer,
            usuario=request.user,
        ))


class CheckinPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, encontro_id):
        encontro, pre_encontro = _pre_encontro_do_contexto(encontro_id)
        _exigir_policy(pode_operar_checkin_pre_encontro(request.user, encontro))
        comando = CheckinPreEncontroCommandSerializer(data=request.data)
        comando.is_valid(raise_exception=True)
        dados = comando.validated_data.copy()
        inscricao_id = dados.pop('inscricao_id', None)
        pessoa_id = dados.pop('pessoa_id', None)
        inscricao = (
            get_object_or_404(InscricaoEncontro, pk=inscricao_id, encontro=encontro)
            if inscricao_id is not None else None
        )
        pessoa = get_object_or_404(Pessoa, pk=pessoa_id) if pessoa_id is not None else None
        try:
            atendimento = pre_encontro_services.registrar_checkin_pre_encontro(
                usuario=request.user,
                pre_encontro=pre_encontro,
                inscricao=inscricao,
                pessoa=pessoa,
                **dados,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        atendimento = _atendimentos_pre_encontro_queryset().get(pk=atendimento.pk)
        return Response(
            _serializar_atendimentos(
                atendimento,
                AtendimentoPreEncontroDetalheSerializer,
                usuario=request.user,
            ),
            status=status.HTTP_201_CREATED,
        )


class RegularizacaoPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, encontro_id, atendimento_id):
        encontro, atendimento = _atendimento_pre_encontro_do_contexto(encontro_id, atendimento_id)
        _exigir_policy(pode_regularizar_pre_encontro(request.user, encontro))
        comando = RegularizacaoPreEncontroCommandSerializer(data=request.data)
        comando.is_valid(raise_exception=True)
        pessoa_id = comando.validated_data.get('pessoa_id')
        inscricao_id = comando.validated_data.get('inscricao_id')
        pessoa = get_object_or_404(Pessoa, pk=pessoa_id) if pessoa_id else None
        inscricao = (
            get_object_or_404(InscricaoEncontro, pk=inscricao_id, encontro=encontro)
            if inscricao_id else None
        )
        try:
            atendimento = pre_encontro_services.regularizar_atendimento_pre_encontro(
                usuario=request.user,
                atendimento=atendimento,
                pessoa=pessoa,
                inscricao=inscricao,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        atendimento = _atendimentos_pre_encontro_queryset().get(pk=atendimento.pk)
        return Response(_serializar_atendimentos(
            atendimento,
            AtendimentoPreEncontroDetalheSerializer,
            usuario=request.user,
        ))


class PagamentoPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, encontro_id, atendimento_id):
        encontro, atendimento = _atendimento_pre_encontro_do_contexto(encontro_id, atendimento_id)
        _exigir_policy(pode_registrar_pagamento_pre_encontro(request.user, encontro))
        comando = PagamentoPreEncontroCommandSerializer(data=request.data)
        comando.is_valid(raise_exception=True)
        try:
            pagamento = pre_encontro_services.registrar_pagamento_pre_encontro(
                usuario=request.user,
                atendimento=atendimento,
                **comando.validated_data,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response(PagamentoPreEncontroSerializer(pagamento).data)


class CuidadosPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id, atendimento_id):
        encontro, atendimento = _atendimento_pre_encontro_do_contexto(encontro_id, atendimento_id)
        _exigir_policy(pode_consultar_cuidados_pre_encontro(request.user, encontro))
        if not atendimento.inscricao_id:
            raise NotFound('Dados de cuidado não encontrados.')
        dados = get_object_or_404(
            DadosCuidadoInscricao,
            inscricao=atendimento.inscricao,
        )
        return Response(CuidadosPreEncontroSerializer(dados).data)


class ConferenciaCuidadoPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, encontro_id, atendimento_id):
        encontro, atendimento = _atendimento_pre_encontro_do_contexto(encontro_id, atendimento_id)
        _exigir_policy(pode_conferir_cuidados_pre_encontro(request.user, encontro))
        if request.data:
            raise ValidationError({'campos_extras': ['Este comando não recebe campos.']})
        if not atendimento.inscricao_id:
            raise NotFound('Dados de cuidado não encontrados.')
        dados = get_object_or_404(DadosCuidadoInscricao, inscricao=atendimento.inscricao)
        try:
            conferencia = pre_encontro_services.conferir_cuidados_pre_encontro(
                usuario=request.user,
                atendimento=atendimento,
                dados_cuidado=dados,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        conferencia = conferencia.__class__.objects.select_related(
            'dados_cuidado', 'conferido_por',
        ).get(pk=conferencia.pk)
        return Response(ConferenciaCuidadoPreEncontroSerializer(conferencia).data)


class FotoPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, encontro_id, atendimento_id):
        encontro, atendimento = _atendimento_pre_encontro_do_contexto(encontro_id, atendimento_id)
        _exigir_policy(pode_operar_foto_pre_encontro(request.user, encontro))
        foto = get_object_or_404(FotoTemporariaPreEncontro, atendimento=atendimento)
        try:
            arquivo = foto.arquivo.open('rb')
        except (FileNotFoundError, OSError) as error:
            raise Http404('Arquivo de imagem não encontrado.') from error
        resposta = FileResponse(
            arquivo,
            as_attachment=False,
            filename='foto-pre-encontro',
            content_type=foto.content_type or 'application/octet-stream',
        )
        resposta['Cache-Control'] = 'private, no-store'
        resposta['X-Content-Type-Options'] = 'nosniff'
        return resposta

    def put(self, request, encontro_id, atendimento_id):
        encontro, atendimento = _atendimento_pre_encontro_do_contexto(encontro_id, atendimento_id)
        _exigir_policy(pode_operar_foto_pre_encontro(request.user, encontro))
        comando = FotoPreEncontroCommandSerializer(data=request.data)
        comando.is_valid(raise_exception=True)
        try:
            pre_encontro_services.registrar_foto_pre_encontro(
                usuario=request.user,
                atendimento=atendimento,
                arquivo=comando.validated_data['foto'],
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response({'possui_foto': True})


class AssociacaoFotoPessoaPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, encontro_id, atendimento_id):
        encontro, atendimento = _atendimento_pre_encontro_do_contexto(
            encontro_id,
            atendimento_id,
        )
        _exigir_policy(
            pode_associar_foto_pessoa_pre_encontro(
                request.user,
                encontro,
            )
        )
        if request.data:
            raise ValidationError({
                'campos_extras': ['Este comando não recebe campos.'],
            })
        try:
            pre_encontro_services.usar_foto_pre_encontro_como_foto_pessoa(
                usuario=request.user,
                atendimento=atendimento,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response({'foto_pessoa_atualizada': True})


class DecisaoVagaPreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, encontro_id, atendimento_id):
        encontro, atendimento = _atendimento_pre_encontro_do_contexto(encontro_id, atendimento_id)
        _exigir_policy(pode_resolver_vaga_pre_encontro(request.user, encontro))
        comando = DecisaoVagaPreEncontroCommandSerializer(data=request.data)
        comando.is_valid(raise_exception=True)
        try:
            decisao = pre_encontro_services.resolver_vaga_pre_encontro(
                usuario=request.user,
                atendimento=atendimento,
                **comando.validated_data,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response({'status': decisao.status})


class CapacidadePreEncontroAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, encontro_id):
        encontro, _ = _pre_encontro_do_contexto(encontro_id)
        _exigir_policy(pode_aumentar_capacidade_pre_encontro(request.user, encontro))
        comando = CapacidadePreEncontroCommandSerializer(data=request.data)
        comando.is_valid(raise_exception=True)
        configuracao = get_object_or_404(
            ConfiguracaoEncontristasEncontro,
            encontro=encontro,
        )
        try:
            configuracao = pre_encontro_services.aumentar_capacidade_pre_encontro(
                usuario=request.user,
                configuracao=configuracao,
                **comando.validated_data,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response({'capacidade': configuracao.capacidade})


class InscricaoEncontroPublicaAPIView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get_throttles(self):
        throttle_class = (
            PublicRegistrationReadThrottle
            if self.request.method == 'GET'
            else PublicRegistrationSubmitThrottle
        )
        return [throttle_class()]

    def _configuracao(self, public_id):
        configuracao = (
            ConfiguracaoEncontristasEncontro.objects
            .select_related('encontro')
            .annotate(
                primeiro_dia_oficial=Min(
                    'encontro__calendarios__dias__data',
                    filter=Q(
                        encontro__calendarios__vigente=True,
                        encontro__calendarios__oficializado_em__isnull=False,
                    ),
                ),
            )
            .filter(
                public_id=public_id,
                encontro__tipo__in=(
                    Encontro.Tipo.ESCALADA,
                    Encontro.Tipo.ESPPA,
                ),
                primeiro_dia_oficial__isnull=False,
            )
            .first()
        )
        if configuracao is None:
            raise NotFound(PUBLIC_REGISTRATION_NOT_FOUND)
        return configuracao

    def get(self, request, public_id):
        configuracao = self._configuracao(public_id)
        serializer = EncontroInscricaoPublicaSerializer(configuracao)
        return Response(serializer.data)

    def post(self, request, public_id):
        configuracao = self._configuracao(public_id)
        serializer = SubmissaoInscricaoPublicaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            inscricao_encontro_services.submeter_inscricao_encontro(
                encontro=configuracao.encontro,
                origem=InscricaoEncontro.Origem.PUBLICA,
                **serializer.validated_data,
            )
        except django_core_validation_error as error:
            public_registration_logger.info(
                'Public encounter registration rejected.',
            )
            _erro_de_dominio(error)
        public_registration_logger.info(
            'Public encounter registration submitted.',
        )
        return Response(
            {'mensagem': 'Inscrição enviada com sucesso.'},
            status=status.HTTP_201_CREATED,
        )


class ConviteEncontroPublicoAPIView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [PublicInvitationThrottle]

    def post(self, request):
        serializer = ConvitePublicoCommandSerializer(data=request.data)
        if not serializer.is_valid():
            raise NotFound(
                oportunidade_convite_services.MENSAGEM_NAO_VALIDADO
            )
        dados = serializer.validated_data
        try:
            if dados['acao'] == 'validar':
                resultado = (
                    oportunidade_convite_services.consultar_convite_publico(
                        token=dados['token'],
                        data_nascimento=dados['data_nascimento'],
                    )
                )
            else:
                resultado = (
                    oportunidade_convite_services.responder_convite_publico(
                        token=dados['token'],
                        data_nascimento=dados['data_nascimento'],
                        decisao=dados['acao'],
                    )
                )
        except oportunidade_convite_services.ConvitePublicoNaoValidado:
            raise NotFound(
                oportunidade_convite_services.MENSAGEM_NAO_VALIDADO
            )
        return Response(ConvitePublicoSerializer(resultado.as_dict()).data)


class InscricaoResolucaoCadastralViewSet(
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = ResolucaoCadastralInscricaoSerializer
    permission_classes = [require_sia_roles(*FICHAS_MANAGEMENT_ROLES)]

    def get_queryset(self):
        return (
            InscricaoEncontro.objects
            .select_related('encontro', 'pessoa', 'dados_declarados')
            .prefetch_related(
                'correspondencias_cadastrais__pessoa_candidata__telefones',
                'correspondencias_cadastrais__decidida_por',
            )
            .order_by('id')
        )

    def get_serializer_class(self):
        if self.action in {
            'gerar_sugestoes',
            'aceitar_correspondencia',
            'rejeitar_correspondencia',
        }:
            return ComandoSemPayloadSerializer
        if self.action in {'criar_pessoa', 'aplicar_campos'}:
            return SelecaoCamposResolucaoSerializer
        return ResolucaoCadastralInscricaoSerializer

    def _resposta(self, inscricao, *, codigo=status.HTTP_200_OK):
        inscricao = self.get_queryset().get(pk=inscricao.pk)
        return Response(
            ResolucaoCadastralInscricaoSerializer(inscricao).data,
            status=codigo,
        )

    def _validar_comando(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return serializer.validated_data

    def _correspondencia(self, inscricao, correspondencia_id):
        return get_object_or_404(
            CorrespondenciaCadastralInscricao,
            pk=correspondencia_id,
            inscricao=inscricao,
        )

    @action(detail=True, methods=['post'], url_path='gerar-sugestoes')
    def gerar_sugestoes(self, request, pk=None):
        inscricao = self.get_object()
        self._validar_comando(request)
        try:
            resolucao_cadastral_services.gerar_sugestoes_cadastrais(
                usuario=request.user,
                inscricao=inscricao,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(inscricao)


    @action(
        detail=True,
        methods=['post'],
        url_path=(
            r'correspondencias/(?P<correspondencia_id>\d+)/aceitar'
        ),
    )
    def aceitar_correspondencia(
        self,
        request,
        pk=None,
        correspondencia_id=None,
    ):
        inscricao = self.get_object()
        self._validar_comando(request)
        correspondencia = self._correspondencia(
            inscricao,
            correspondencia_id,
        )
        try:
            resolucao_cadastral_services.aceitar_correspondencia_cadastral(
                usuario=request.user,
                inscricao=inscricao,
                correspondencia=correspondencia,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(inscricao)

    @action(
        detail=True,
        methods=['post'],
        url_path=(
            r'correspondencias/(?P<correspondencia_id>\d+)/rejeitar'
        ),
    )
    def rejeitar_correspondencia(
        self,
        request,
        pk=None,
        correspondencia_id=None,
    ):
        inscricao = self.get_object()
        self._validar_comando(request)
        correspondencia = self._correspondencia(
            inscricao,
            correspondencia_id,
        )
        try:
            resolucao_cadastral_services.rejeitar_correspondencia_cadastral(
                usuario=request.user,
                inscricao=inscricao,
                correspondencia=correspondencia,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(inscricao)

    @action(detail=True, methods=['post'], url_path='criar-pessoa')
    def criar_pessoa(self, request, pk=None):
        inscricao = self.get_object()
        dados = self._validar_comando(request)
        try:
            resolucao_cadastral_services.criar_pessoa_da_inscricao(
                usuario=request.user,
                inscricao=inscricao,
                campos=dados['campos'],
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(inscricao, codigo=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='aplicar-campos')
    def aplicar_campos(self, request, pk=None):
        inscricao = self.get_object()
        dados = self._validar_comando(request)
        try:
            resolucao_cadastral_services.aplicar_dados_declarados(
                usuario=request.user,
                inscricao=inscricao,
                campos=dados['campos'],
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(inscricao)


class CampanhaConvitesEncontroViewSet(viewsets.GenericViewSet):
    queryset = Encontro.objects.order_by('id')
    serializer_class = CampanhaConvitesInternaSerializer
    permission_classes = [HasAnySiaRole]
    read_roles = FICHAS_MANAGEMENT_ROLES
    write_roles = (SiaRole.FICHAS,)

    def get_serializer_class(self):
        if self.action == 'iniciar':
            return IniciarCampanhaConvitesSerializer
        if self.action == 'prorrogar':
            return ProrrogarCampanhaConvitesSerializer
        if self.action in {'encerrar', 'recusar', 'nova_vaga'}:
            return JustificativaCampanhaConvitesSerializer
        if self.action == 'reabrir_recusa':
            return ReabrirRecusaCampanhaSerializer
        if self.action == 'projecao':
            return ProjecaoCampanhaConvitesSerializer
        if self.action == 'processar_prazo':
            return ComandoSemPayloadSerializer
        return CampanhaConvitesInternaSerializer

    def _dados_comando(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return serializer.validated_data

    def _campanha(self, encontro):
        return get_object_or_404(
            CampanhaConvitesEncontro.objects.select_related('encontro'),
            encontro=encontro,
        )

    def _resposta(self, campanha, *, codigo=status.HTTP_200_OK):
        campanha = (
            CampanhaConvitesEncontro.objects
            .select_related('encontro', 'iniciada_por')
            .prefetch_related('rodadas__oportunidades')
            .get(pk=campanha.pk)
        )
        return Response(
            CampanhaConvitesInternaSerializer(campanha).data,
            status=codigo,
        )

    def retrieve(self, request, pk=None):
        encontro = self.get_object()
        campanha = campanha_convites_services.consultar_campanha(
            usuario=request.user,
            encontro=encontro,
        )
        if campanha is None:
            raise NotFound('Campanha de convites não encontrada.')
        return self._resposta(campanha)

    @action(detail=True, methods=['post'])
    def iniciar(self, request, pk=None):
        encontro = self.get_object()
        dados = self._dados_comando(request)
        try:
            resultado = campanha_convites_services.iniciar_campanha(
                usuario=request.user,
                encontro=encontro,
                **dados,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(
            resultado.campanha,
            codigo=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=['post'], url_path='processar-prazo')
    def processar_prazo(self, request, pk=None):
        encontro = self.get_object()
        self._dados_comando(request)
        try:
            campanha = campanha_convites_services.processar_prazo(
                usuario=request.user,
                campanha=self._campanha(encontro),
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(campanha)

    @action(detail=True, methods=['post'])
    def prorrogar(self, request, pk=None):
        encontro = self.get_object()
        dados = self._dados_comando(request)
        try:
            resultado = campanha_convites_services.prorrogar_campanha(
                usuario=request.user,
                campanha=self._campanha(encontro),
                **dados,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(resultado.campanha)

    @action(detail=True, methods=['post'])
    def encerrar(self, request, pk=None):
        encontro = self.get_object()
        dados = self._dados_comando(request)
        try:
            campanha = campanha_convites_services.encerrar_campanha(
                usuario=request.user,
                campanha=self._campanha(encontro),
                **dados,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(campanha)

    @action(
        detail=True,
        methods=['post'],
        url_path=r'oportunidades/(?P<oportunidade_id>\d+)/recusar',
    )
    def recusar(self, request, pk=None, oportunidade_id=None):
        encontro = self.get_object()
        dados = self._dados_comando(request)
        oportunidade = get_object_or_404(
            OportunidadeConviteEncontro,
            pk=oportunidade_id,
            rodada__campanha__encontro=encontro,
        )
        try:
            campanha_convites_services.registrar_recusa(
                usuario=request.user,
                oportunidade=oportunidade,
                **dados,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(self._campanha(encontro))

    @action(detail=True, methods=['post'], url_path='reabrir-recusa')
    def reabrir_recusa(self, request, pk=None):
        encontro = self.get_object()
        dados = self._dados_comando(request)
        convite = get_object_or_404(
            ConviteEncontro,
            pk=dados.pop('convite_id'),
            encontro=encontro,
            finalidade=ConviteEncontro.Finalidade.PARTICIPAR,
        )
        try:
            campanha_convites_services.reabrir_recusa(
                usuario=request.user,
                campanha=self._campanha(encontro),
                convite=convite,
                **dados,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(self._campanha(encontro))

    @action(detail=True, methods=['post'], url_path='nova-vaga')
    def nova_vaga(self, request, pk=None):
        encontro = self.get_object()
        dados = self._dados_comando(request)
        try:
            campanha_convites_services.abrir_reposicao_nova_vaga(
                usuario=request.user,
                campanha=self._campanha(encontro),
                **dados,
            )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(self._campanha(encontro))

    @action(detail=True, methods=['get'])
    def projecao(self, request, pk=None):
        projecao = campanha_convites_services.projetar_lista_espera(
            usuario=request.user,
            encontro=self.get_object(),
        )
        return Response(ProjecaoCampanhaConvitesSerializer(
            projecao.as_dict(),
        ).data)


class ConviteEncontroCommandViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    queryset = ConviteEncontro.objects.select_related(
        'pessoa',
        'encontro',
        'inscricao',
    )
    serializer_class = ConviteEncontroCommandSerializer
    permission_classes = [require_sia_roles(*FICHAS_MANAGEMENT_ROLES)]

    def list(self, request, *args, **kwargs):
        encontro = request.query_params.get('encontro', '')
        if not encontro:
            raise MethodNotAllowed(request.method)
        if not encontro.isascii() or not encontro.isdigit() or int(encontro) <= 0:
            raise ValidationError({'encontro': 'Informe um Encontro válido.'})
        if request.query_params.get('finalidade', 'trabalhar') != 'trabalhar':
            raise ValidationError({'finalidade': 'Somente convites de trabalho são permitidos.'})
        filtro_status = request.query_params.get('status')
        if filtro_status is not None and filtro_status not in ConviteEncontro.Status.values:
            raise ValidationError({'status': 'Informe um status válido.'})
        queryset = self.get_queryset().select_related('trabalho').filter(
            encontro_id=int(encontro), finalidade=ConviteEncontro.Finalidade.TRABALHAR,
        ).order_by('-criado_em', '-id')
        if filtro_status is not None:
            queryset = queryset.filter(status=filtro_status)
        page = self.paginate_queryset(queryset)
        if page is not None:
            return self.get_paginated_response(ConviteTrabalhoLeituraSerializer(page, many=True).data)
        return Response(ConviteTrabalhoLeituraSerializer(queryset, many=True).data)

    def perform_create(self, serializer):
        with transaction.atomic():
            convite = serializer.save()
            avaliacao = getattr(convite, 'avaliacao_elegibilidade', None)
            codigos = (
                ','.join(avaliacao.codigos)
                if avaliacao is not None
                else '-'
            )
            avisos_confirmados = bool(
                avaliacao is not None and avaliacao.avisos
            )
            LogSistema.objects.create(
                usuario=self.request.user,
                acao='CREATE',
                modulo='ConviteEncontro',
                descricao=(
                    f'ConviteEncontro ID {convite.pk} criado; '
                    f'avisos_confirmados={str(avisos_confirmados).lower()}; '
                    f'códigos de avaliação: {codigos}.'
                ),
            )

    @action(detail=True, methods=['post'], url_path='responder')
    def responder(self, request, pk=None):
        convite = self.get_object()
        serializer = RespostaConviteEncontroCommandSerializer(
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            convite = serializer.save(convite=convite)
            LogSistema.objects.create(
                usuario=request.user,
                acao='UPDATE',
                modulo='ConviteEncontro',
                descricao=f'ConviteEncontro ID {convite.pk} respondido.',
            )
        return Response(
            self.get_serializer(convite).data,
            status=status.HTTP_200_OK,
        )

    @action(detail=True, methods=['post'], url_path='responder-trabalho')
    def responder_trabalho(self, request, pk=None):
        convite = get_object_or_404(self.filter_queryset(self.get_queryset()), pk=pk, finalidade=ConviteEncontro.Finalidade.TRABALHAR)
        serializer = RespostaConviteEncontroCommandSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            convite = serializer.save(convite=convite)
            LogSistema.objects.create(usuario=request.user, acao='UPDATE', modulo='ConviteEncontro', descricao=f'ConviteEncontro ID {convite.pk} respondido.')
        return Response(self.get_serializer(convite).data, status=status.HTTP_200_OK)


class ResultadoParticipacaoCommandViewSet(
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    queryset = ResultadoParticipacaoEncontro.objects.select_related(
        'pessoa',
        'encontro',
        'convite',
    )
    serializer_class = ResultadoParticipacaoCommandSerializer
    permission_classes = [require_sia_roles(*FICHAS_MANAGEMENT_ROLES)]

    def perform_create(self, serializer):
        with transaction.atomic():
            participacao = serializer.save()
            LogSistema.objects.create(
                usuario=self.request.user,
                acao='CREATE',
                modulo='ParticipacaoEncontroResultado',
                descricao=(
                    f'ParticipacaoEncontroResultado ID {participacao.pk} '
                    'registrada.'
                ),
            )


class EquipeEncontroViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = EquipeEncontroSerializer
    permission_classes = [require_sia_roles(*FICHAS_MANAGEMENT_ROLES)]
    pagination_class = None

    def get_queryset(self):
        queryset = (
            EquipeEncontro.objects
            .select_related('encontro', 'template_origem')
            .prefetch_related('roles__trabalhos__pessoa')
            .order_by('encontro_id', 'ordem', 'id')
        )
        encontro_id = self.request.query_params.get('encontro')
        if self.action == 'list':
            if not encontro_id:
                raise ValidationError({
                    'encontro': ['Este filtro é obrigatório.'],
                })
            queryset = queryset.filter(encontro_id=encontro_id)
        return queryset


class TrabalhoEncontroCommandViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = TrabalhoEncontroCommandSerializer
    permission_classes = [require_sia_roles(*FICHAS_MANAGEMENT_ROLES)]
    pagination_class = None

    def get_queryset(self):
        queryset = (
            TrabalhoEncontro.objects
            .select_related(
                'pessoa',
                'encontro',
                'convite',
                'role_equipe__equipe_encontro',
            )
            .order_by('id')
        )
        encontro_id = self.request.query_params.get('encontro')
        if self.action == 'list':
            if not encontro_id:
                raise ValidationError({
                    'encontro': ['Este filtro é obrigatório.'],
                })
            queryset = queryset.filter(encontro_id=encontro_id)
        return queryset

    def get_serializer_class(self):
        return {
            'alocar': AlocacaoTrabalhoCommandSerializer,
            'realocar': AlocacaoTrabalhoCommandSerializer,
            'resultado': ResultadoTrabalhoCommandSerializer,
            'substituir': SubstituicaoTrabalhoCommandSerializer,
        }.get(self.action, TrabalhoEncontroCommandSerializer)

    def _resposta(self, trabalho):
        return Response(
            TrabalhoEncontroCommandSerializer(
                trabalho,
                context=self.get_serializer_context(),
            ).data,
            status=status.HTTP_200_OK,
        )

    def _auditar(self, request, trabalho, operacao, *, acao='UPDATE'):
        avaliacao = getattr(trabalho, 'avaliacao_elegibilidade', None)
        codigos = ','.join(avaliacao.codigos) if avaliacao is not None else '-'
        avisos_confirmados = bool(avaliacao is not None and avaliacao.avisos)
        LogSistema.objects.create(
            usuario=request.user,
            acao=acao,
            modulo='TrabalhoEncontro',
            descricao=(
                f'TrabalhoEncontro ID {trabalho.pk}: {operacao}; '
                f'avisos_confirmados={str(avisos_confirmados).lower()}; '
                f'códigos de avaliação: {codigos}.'
            ),
        )

    def perform_create(self, serializer):
        with transaction.atomic():
            trabalho = serializer.save()
            self._auditar(
                self.request,
                trabalho,
                'iniciado',
                acao='CREATE',
            )

    def _executar_com_avaliacao(self, request, operacao, nome):
        trabalho = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                trabalho = operacao(trabalho, **serializer.validated_data)
                self._auditar(request, trabalho, nome)
        except django_core_validation_error as error:
            _erro_de_trabalho(error)
        return self._resposta(trabalho)

    @action(detail=True, methods=['post'])
    def alocar(self, request, pk=None):
        return self._executar_com_avaliacao(
            request,
            trabalho_services.alocar_trabalho,
            'alocado',
        )

    @action(detail=True, methods=['post'])
    def realocar(self, request, pk=None):
        return self._executar_com_avaliacao(
            request,
            trabalho_services.alocar_trabalho,
            'realocado',
        )

    @action(detail=True, methods=['post'])
    def desalocar(self, request, pk=None):
        trabalho = self.get_object()
        try:
            with transaction.atomic():
                trabalho = trabalho_services.desalocar_trabalho(trabalho)
                self._auditar(request, trabalho, 'desalocado')
        except django_core_validation_error as error:
            _erro_de_trabalho(error)
        return self._resposta(trabalho)

    @action(detail=True, methods=['post'])
    def retirar(self, request, pk=None):
        trabalho = self.get_object()
        try:
            with transaction.atomic():
                trabalho = trabalho_services.retirar_trabalho(trabalho)
                self._auditar(request, trabalho, 'retirado')
        except django_core_validation_error as error:
            _erro_de_trabalho(error)
        return self._resposta(trabalho)

    @action(detail=True, methods=['post'])
    def resultado(self, request, pk=None):
        trabalho = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                trabalho = trabalho_services.registrar_resultado_trabalho(
                    trabalho,
                    **serializer.validated_data,
                )
                self._auditar(request, trabalho, 'resultado registrado')
        except django_core_validation_error as error:
            _erro_de_trabalho(error)
        return self._resposta(trabalho)

    @action(detail=True, methods=['post'])
    def substituir(self, request, pk=None):
        trabalho = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                anterior, novo = trabalho_services.substituir_trabalho(
                    trabalho,
                    **serializer.validated_data,
                )
                self._auditar(request, anterior, 'substituído')
                self._auditar(request, novo, 'substituto alocado')
        except django_core_validation_error as error:
            _erro_de_trabalho(error)
        return Response({
            'anterior': TrabalhoEncontroCommandSerializer(anterior).data,
            'novo': TrabalhoEncontroCommandSerializer(novo).data,
        })


class PropostaVioleirosViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [HasAnySiaRole]
    read_roles = MME_PROPOSAL_READ_ROLES
    write_roles = MME_PROPOSAL_MANAGEMENT_ROLES
    action_roles = {
        'editar_nome': MME_PROPOSAL_MANAGEMENT_ROLES,
        'preencher_posicao': MME_PROPOSAL_MANAGEMENT_ROLES,
        'substituir_posicao': MME_PROPOSAL_MANAGEMENT_ROLES,
        'retirar_item': MME_PROPOSAL_MANAGEMENT_ROLES,
        'encerrar': MME_PROPOSAL_MANAGEMENT_ROLES,
        'resumo': MME_PROPOSAL_READ_ROLES,
        'aproveitar_candidato': FICHAS_MANAGEMENT_ROLES,
    }
    pagination_class = None

    def get_queryset(self):
        queryset = (
            PropostaVioleiros.objects
            .select_related('encontro')
            .order_by('encontro_id', 'criada_em', 'id')
        )
        encontro_id = self.request.query_params.get('encontro')
        if self.action == 'list':
            if not encontro_id:
                raise ValidationError({
                    'encontro': ['Este filtro é obrigatório.'],
                })
            queryset = queryset.filter(encontro_id=encontro_id)
        return queryset

    def get_serializer_class(self):
        return {
            'create': CriacaoPropostaVioleirosCommandSerializer,
            'editar_nome': EdicaoPropostaVioleirosCommandSerializer,
            'preencher_posicao': (
                PreenchimentoPropostaVioleirosCommandSerializer
            ),
            'substituir_posicao': (
                SubstituicaoPropostaVioleirosCommandSerializer
            ),
            'retirar_item': ItemPropostaVioleirosCommandSerializer,
            'aproveitar_candidato': (
                AproveitamentoPropostaVioleirosCommandSerializer
            ),
        }.get(self.action, PropostaVioleirosSerializer)

    def _resposta(self, proposta, *, status_code=status.HTTP_200_OK):
        proposta = self.get_queryset().get(pk=proposta.pk)
        return Response(
            PropostaVioleirosSerializer(
                proposta,
                context=self.get_serializer_context(),
            ).data,
            status=status_code,
        )

    def _auditar(self, request, proposta, operacao, *, acao='UPDATE'):
        LogSistema.objects.create(
            usuario=request.user,
            acao=acao,
            modulo='PropostaVioleiros',
            descricao=f'PropostaVioleiros ID {proposta.pk}: {operacao}.',
        )

    def list(self, request, *args, **kwargs):
        precisa_completar = request.query_params.get('precisa_completar')
        if precisa_completar not in {None, 'true', 'false'}:
            raise ValidationError({
                'precisa_completar': ['Use true ou false.'],
            })

        propostas = list(self.get_queryset())
        for proposta in propostas:
            proposta._resumo_violeiros = (
                proposta_violeiros_services.resumir_proposta_violeiros(
                    proposta
                )
            )
        if precisa_completar is not None:
            esperado = precisa_completar == 'true'
            propostas = [
                proposta
                for proposta in propostas
                if (
                    proposta.status == PropostaVioleiros.Status.ABERTA
                    and proposta._resumo_violeiros.precisa_completar
                ) == esperado
            ]
        return Response(PropostaVioleirosSerializer(
            propostas,
            many=True,
            context=self.get_serializer_context(),
        ).data)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                proposta = (
                    proposta_violeiros_services.criar_proposta_violeiros(
                        **serializer.validated_data,
                    )
                )
                self._auditar(request, proposta, 'criada', acao='CREATE')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(proposta, status_code=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'], url_path='editar-nome')
    def editar_nome(self, request, pk=None):
        proposta = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                proposta = (
                    proposta_violeiros_services.editar_proposta_violeiros(
                        proposta,
                        **serializer.validated_data,
                    )
                )
                self._auditar(request, proposta, 'nome alterado')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(proposta)

    @action(detail=True, methods=['post'], url_path='preencher-posicao')
    def preencher_posicao(self, request, pk=None):
        proposta = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                item = (
                    proposta_violeiros_services.preencher_posicao_proposta(
                        proposta,
                        **serializer.validated_data,
                    )
                )
                self._auditar(
                    request,
                    proposta,
                    f'posição preenchida pelo item {item.pk}',
                )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(proposta, status_code=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='substituir-posicao')
    def substituir_posicao(self, request, pk=None):
        proposta = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item = get_object_or_404(
            ItemPropostaVioleiros,
            pk=serializer.validated_data['item'].pk,
            proposta=proposta,
        )
        try:
            with transaction.atomic():
                anterior, novo = (
                    proposta_violeiros_services.substituir_ocupacao_proposta(
                        item,
                        perfil_alpinista=(
                            serializer.validated_data['perfil_alpinista']
                        ),
                    )
                )
                self._auditar(
                    request,
                    proposta,
                    f'item {anterior.pk} substituído pelo item {novo.pk}',
                )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(proposta)

    @action(detail=True, methods=['post'], url_path='retirar-item')
    def retirar_item(self, request, pk=None):
        proposta = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item = get_object_or_404(
            ItemPropostaVioleiros,
            pk=serializer.validated_data['item'].pk,
            proposta=proposta,
        )
        try:
            with transaction.atomic():
                item = proposta_violeiros_services.retirar_item_proposta(item)
                self._auditar(
                    request,
                    proposta,
                    f'item {item.pk} retirado',
                )
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(proposta)

    @action(detail=True, methods=['post'])
    def encerrar(self, request, pk=None):
        proposta = self.get_object()
        try:
            with transaction.atomic():
                proposta = (
                    proposta_violeiros_services.encerrar_proposta_violeiros(
                        proposta
                    )
                )
                self._auditar(request, proposta, 'encerrada')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(proposta)

    @action(detail=True, methods=['get'])
    def resumo(self, request, pk=None):
        return self._resposta(self.get_object())

    @action(detail=True, methods=['post'], url_path='aproveitar-candidato')
    def aproveitar_candidato(self, request, pk=None):
        proposta = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item = get_object_or_404(
            ItemPropostaVioleiros,
            pk=serializer.validated_data['item'].pk,
            proposta=proposta,
        )
        try:
            with transaction.atomic():
                pessoa = (
                    proposta_violeiros_services
                    .obter_candidato_para_aproveitamento(item)
                )
                convite = trabalho_services.criar_convite_trabalho(
                    pessoa=pessoa,
                    encontro=proposta.encontro,
                    role_proposta=serializer.validated_data.get('role_equipe'),
                    confirmar_avisos=serializer.validated_data.get(
                        'confirmar_avisos',
                        False,
                    ),
                )
                LogSistema.objects.create(
                    usuario=request.user,
                    acao='CREATE',
                    modulo='ConviteEncontro',
                    descricao=(
                        f'ConviteEncontro ID {convite.pk}: aproveitamento do '
                        f'ItemPropostaVioleiros ID {item.pk} solicitado.'
                    ),
                )
        except django_core_validation_error as error:
            _erro_de_trabalho(error)
        return Response(
            ConviteEncontroCommandSerializer(
                convite,
                context=self.get_serializer_context(),
            ).data,
            status=status.HTTP_200_OK,
        )


from .models import AtribuicaoGrupoCor, GrupoCorEncontro
from .serializers import GrupoCorAtribuicaoSerializer, GrupoCorCriacaoSerializer, GrupoCorEdicaoSerializer
from .services import grupos_cores as grupos_cores_services
from .services import quadrante as quadrante_services
from .models import VersaoQuadrante
from .serializers import VersaoQuadranteCriacaoSerializer


class VersaoQuadranteViewSet(viewsets.GenericViewSet):
    permission_classes = [HasAnySiaRole]
    read_roles = (SiaRole.DIRETORIA, SiaRole.FICHAS)
    write_roles = (SiaRole.FICHAS,)
    pagination_class = None

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        response['Cache-Control'] = 'no-store, private' if getattr(self, 'action', None) == 'pdf' and response.status_code == 200 else 'no-store'
        return response

    def permission_denied(self, request, message=None, code=None):
        if request.user.is_authenticated:
            try:
                from django.db import transaction
                with transaction.atomic():
                    pk = self.kwargs.get('pk')
                    if pk and str(pk).isdigit():
                        encontro_id = VersaoQuadrante.objects.filter(pk=pk).values_list('encontro_id', flat=True).first()
                    else:
                        encontro_id = request.query_params.get('encontro') if request.method in ('GET', 'HEAD') else request.data.get('encontro_id')
                    if str(encontro_id).isdigit() and 0 < int(encontro_id) < 2**63:
                        encontro = Encontro.objects.filter(pk=encontro_id).first()
                        if encontro:
                            quadrante_services.auditar(encontro, request.user, 'quadrante.acesso_negado', encontro.pk)
            except Exception:
                pass
        return super().permission_denied(request, message=message, code=code)

    def _id(self, value):
        return GrupoCorEncontroViewSet._id(self, value)

    def _queryset(self):
        return VersaoQuadrante.objects.select_related('gerado_por').only('id', 'numero', 'encontro_id', 'gerado_em', 'gerado_por_id', 'gerado_por__username', 'gerado_por__first_name', 'gerado_por__last_name', 'schema_version')

    def _dados(self, versao):
        usuario = versao.gerado_por
        atual = not VersaoQuadrante.objects.filter(encontro_id=versao.encontro_id, numero__gt=versao.numero).exists()
        return {'id': versao.pk, 'numero': versao.numero, 'encontro_id': versao.encontro_id, 'gerado_em': versao.gerado_em, 'gerado_por': {'id': usuario.pk, 'nome': usuario.get_full_name() or usuario.username}, 'schema_version': versao.schema_version, 'atual': atual}

    def list(self, request):
        encontro = get_object_or_404(Encontro, pk=self._id(request.query_params.get('encontro')))
        modelo_equipes_services.exigir_canonico(encontro)
        return Response([self._dados(v) for v in self._queryset().filter(encontro=encontro).order_by('-numero')[:2]])

    @action(detail=True, methods=['get'], url_path=r'pdf/(?P<formato>resumido|detalhado|detalhado-saude)')
    def pdf(self, request, pk=None, formato=None):
        import hashlib
        from .models import VersaoQuadrantePdf
        from .services import quadrante_pdf

        versao = get_object_or_404(VersaoQuadrante.objects.select_related('encontro'), pk=self._id(pk))
        modelo_equipes_services.exigir_canonico(versao.encontro)
        if formato == 'detalhado-saude':
            from django.db import transaction
            from .permissions import pode_acessar_saude_quadrante
            from .services import quadrante_saude

            if not pode_acessar_saude_quadrante(request.user):
                try:
                    with transaction.atomic():
                        quadrante_services.auditar(versao.encontro, request.user, 'quadrante.saude_negada', versao.pk)
                except Exception:
                    pass
                return Response({'codigo': 'saude_sem_permissao'}, status=403)
            motivos = request.query_params.getlist('motivo')
            if len(motivos) != 1 or motivos[0] not in quadrante_saude.MOTIVOS:
                return Response({'codigo': 'motivo_invalido'}, status=400)
            motivo = motivos[0]
            try:
                saude = quadrante_saude.ler(versao)
            except quadrante_saude.SaudeIndisponivel:
                return Response({'codigo': 'saude_indisponivel'}, status=409)
            if saude is None:
                return Response({'codigo': 'versao_sem_saude'}, status=409)
        pdf = VersaoQuadrantePdf.objects.filter(versao_id=versao.pk).first()
        if pdf is None:
            return Response({'codigo': 'versao_sem_pdf'}, status=409)
        if formato == 'resumido':
            conteudo = bytes(pdf.resumido)
            if hashlib.sha256(conteudo).hexdigest() != pdf.sha256:
                raise quadrante_services.PdfIndisponivel()
        else:
            try:
                if pdf.template_version != quadrante_pdf.TEMPLATE_VERSION:
                    raise ValueError('Template indisponível')
                if formato == 'detalhado-saude':
                    conteudo = quadrante_pdf.renderizar_pdf(versao.snapshot, 'detalhado_saude', numero=versao.numero, gerado_em=versao.gerado_em, saude=saude, motivo=motivo)
                else:
                    conteudo = quadrante_pdf.renderizar_pdf(versao.snapshot, formato, numero=versao.numero, gerado_em=versao.gerado_em)

            except Exception:
                raise quadrante_services.PdfIndisponivel() from None
        quadrante_services.verificar_pdf(conteudo)
        try:
            if formato == 'detalhado-saude':
                quadrante_services.auditar(versao.encontro, request.user, 'quadrante.pdf_saude_baixado', versao.pk, novo={'numero': versao.numero, 'schema_version': versao.schema_version, 'formato': 'detalhado_saude', 'motivo': motivo})
            else:
                quadrante_services.auditar(versao.encontro, request.user, 'quadrante.pdf_baixado', versao.pk, novo={'numero': versao.numero, 'schema_version': versao.schema_version, 'formato': formato})

        except Exception:
            raise quadrante_services.PdfIndisponivel() from None
        resposta = HttpResponse(conteudo, content_type='application/pdf')
        resposta['Content-Disposition'] = f'attachment; filename="quadrante-{versao.encontro_id}-v{versao.numero}-{formato}.pdf"'
        resposta['Cache-Control'] = 'no-store, private'
        resposta['X-Content-Type-Options'] = 'nosniff'
        return resposta

    def retrieve(self, request, pk=None):
        versao = get_object_or_404(self._queryset(), pk=self._id(pk))
        encontro = get_object_or_404(Encontro, pk=versao.encontro_id)
        modelo_equipes_services.exigir_canonico(encontro)
        quadrante_services.auditar(encontro, request.user, 'quadrante.versao_consultada', versao.pk, novo={'numero': versao.numero, 'schema_version': versao.schema_version})
        dados = self._dados(versao)
        dados['snapshot'] = VersaoQuadrante.objects.filter(pk=versao.pk).values_list('snapshot', flat=True).get()
        return Response(dados)

    def create(self, request):
        serializer = VersaoQuadranteCriacaoSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dados = dict(serializer.validated_data)
        encontro = get_object_or_404(Encontro, pk=dados.pop('encontro_id'))
        try:
            versao = quadrante_services.gerar(encontro, request.user, **dados)
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response(self._dados(versao), status=status.HTTP_201_CREATED)


class GrupoCorEncontroViewSet(viewsets.GenericViewSet):
    permission_classes = [HasAnySiaRole]
    read_roles = (SiaRole.SUPORTE, SiaRole.DIRETORIA, SiaRole.FICHAS)
    write_roles = (SiaRole.FICHAS,)
    pagination_class = None

    def _id(self, value):
        try:
            if not isinstance(value, (str, int)) or isinstance(value, bool):
                raise ValueError
            value = int(value)
            if not 0 < value < 2**63:
                raise ValueError
            return value
        except (ValueError, TypeError):
            raise ValidationError('Informe um identificador válido.')

    def _encontro(self, value):
        encontro = get_object_or_404(Encontro, pk=self._id(value))
        try:
            grupos_cores_services.validar_encontro(encontro)
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return encontro

    def _grupo(self, pk):
        return get_object_or_404(GrupoCorEncontro, pk=self._id(pk))

    def _dados(self, grupo):
        total = AtribuicaoGrupoCor.objects.filter(
            grupo=grupo, pessoa__in=grupos_cores_services.elegiveis(grupo.encontro),
        ).count()
        return {'id': grupo.pk, 'encontro_id': grupo.encontro_id, 'nome': grupo.nome, 'cor': grupo.cor, 'total': total}

    def list(self, request):
        encontro = self._encontro(request.query_params.get('encontro'))
        return Response([self._dados(grupo) for grupo in GrupoCorEncontro.objects.filter(encontro=encontro).select_related('encontro').order_by('pk')])

    def create(self, request):
        serializer = GrupoCorCriacaoSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dados = dict(serializer.validated_data)
        encontro = self._encontro(dados.pop('encontro_id'))
        try:
            grupo = grupos_cores_services.criar(encontro, ator=request.user, **dados)
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response(self._dados(grupo), status=status.HTTP_201_CREATED)

    def partial_update(self, request, pk=None):
        grupo = self._grupo(pk)
        serializer = GrupoCorEdicaoSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            grupo = grupos_cores_services.editar(grupo, ator=request.user, **serializer.validated_data)
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response(self._dados(grupo))

    def destroy(self, request, pk=None):
        grupo = self._grupo(pk)
        serializer = ComandoSemPayloadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            grupos_cores_services.remover(grupo, ator=request.user)
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['get'])
    def encontristas(self, request):
        encontro = self._encontro(request.query_params.get('encontro'))
        atribuicoes = dict(AtribuicaoGrupoCor.objects.filter(encontro=encontro).values_list('pessoa_id', 'grupo_id'))
        pessoas = grupos_cores_services.elegiveis(encontro).order_by('nome', 'pk')
        return Response([{'pessoa_id': pessoa.pk, 'nome': pessoa.nome, 'grupo_id': atribuicoes.get(pessoa.pk)} for pessoa in pessoas])

    @action(detail=False, methods=['post'])
    def atribuir(self, request):
        serializer = GrupoCorAtribuicaoSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dados = serializer.validated_data
        encontro = self._encontro(dados['encontro_id'])
        pessoa = get_object_or_404(Pessoa, pk=dados['pessoa_id'])
        grupo = self._grupo(dados['grupo_id']) if dados['grupo_id'] is not None else None
        try:
            grupos_cores_services.atribuir(encontro, pessoa, grupo, ator=request.user)
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response({'pessoa_id': pessoa.pk, 'grupo_id': grupo.pk if grupo else None})


class SessaoFormativaCommandViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [HasAnySiaRole]
    read_roles = FORMATION_HISTORY_ROLES
    write_roles = FORMATION_MANAGEMENT_ROLES
    action_roles = {
        'palestrantes': FORMATION_HISTORY_ROLES,
        'seletor_palestrantes': FORMATION_MANAGEMENT_ROLES,
        'alterar_tema': FORMATION_MANAGEMENT_ROLES,
        'cancelar': FORMATION_MANAGEMENT_ROLES,
        'adicionar_palestrante': FORMATION_MANAGEMENT_ROLES,
        'remover_palestrante': FORMATION_MANAGEMENT_ROLES,
        'realizar': FORMATION_MANAGEMENT_ROLES,
    }
    pagination_class = None

    @action(detail=False, methods=['get'], url_path='seletor-palestrantes')
    def seletor_palestrantes(self, request):
        encontro_id = request.query_params.get('encontro')
        if not encontro_id:
            raise ValidationError({'encontro': ['Este filtro é obrigatório.']})
        try:
            encontro_id = int(encontro_id)
            if encontro_id <= 0:
                raise ValueError
        except ValueError:
            raise ValidationError({'encontro': ['Informe um inteiro positivo.']})
        encontro = get_object_or_404(Encontro, pk=encontro_id)
        search = request.query_params.get('search', '').strip()
        if '\x00' in search:
            raise ValidationError({'search': ['Caracteres inválidos.']})
        if len(search) > 100:
            raise ValidationError({'search': ['Use no máximo 100 caracteres.']})

        queryset = PerfilAlpinista.objects.select_related('pessoa')
        if encontro.tipo == Encontro.Tipo.AVC:
            trabalhos = TrabalhoEncontro.objects.filter(
                encontro=encontro,
                status__in=formacao_services.STATUS_TRABALHO_COMPATIVEIS_AVC,
            ).values('pessoa_id')
            queryset = queryset.filter(pessoa_id__in=trabalhos)
        if search:
            queryset = queryset.filter(pessoa__nome__icontains=search)
        queryset = queryset.order_by('pessoa__nome', 'id')
        paginator = PageNumberPagination()
        pagina = paginator.paginate_queryset(queryset, request, view=self)
        return paginator.get_paginated_response(
            SeletorPalestranteFormacaoSerializer(pagina, many=True).data,
        )

    def get_queryset(self):
        queryset = (
            SessaoFormativa.objects
            .select_related('encontro')
            .prefetch_related('palestrantes__perfil_alpinista__pessoa')
            .order_by('encontro_id', 'id')
        )
        encontro_id = self.request.query_params.get('encontro')
        if self.action == 'list':
            if not encontro_id:
                raise ValidationError({
                    'encontro': ['Este filtro é obrigatório.'],
                })
            try:
                encontro_id = int(encontro_id)
            except ValueError:
                raise ValidationError({'encontro': ['Informe um inteiro positivo.']})
            if -(2**63) <= encontro_id < 2**63:
                queryset = queryset.filter(encontro_id=encontro_id)
            else:
                queryset = queryset.none()
        return queryset

    def get_serializer_class(self):
        return {
            'create': CriacaoSessaoFormativaCommandSerializer,
            'alterar_tema': AlteracaoTemaSessaoCommandSerializer,
            'adicionar_palestrante': PalestranteSessaoCommandSerializer,
            'remover_palestrante': RemocaoPalestranteCommandSerializer,
            'realizar': RealizacaoSessaoCommandSerializer,
        }.get(self.action, SessaoFormativaSerializer)

    def _resposta(self, sessao, *, status_code=status.HTTP_200_OK):
        sessao = self.get_queryset().get(pk=sessao.pk)
        return Response(
            SessaoFormativaSerializer(
                sessao,
                context=self.get_serializer_context(),
            ).data,
            status=status_code,
        )

    def _auditar(self, request, sessao, operacao, *, acao='UPDATE'):
        LogSistema.objects.create(
            usuario=request.user,
            acao=acao,
            modulo='SessaoFormativa',
            descricao=f'SessaoFormativa ID {sessao.pk}: {operacao}.',
        )

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            sessao = serializer.save()
            self._auditar(request, sessao, 'criada', acao='CREATE')
        return self._resposta(sessao, status_code=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'], url_path='alterar-tema')
    def alterar_tema(self, request, pk=None):
        sessao = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                sessao = formacao_services.alterar_tema_sessao(
                    sessao,
                    **serializer.validated_data,
                )
                self._auditar(request, sessao, 'tema alterado')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(sessao)

    @action(detail=True, methods=['post'])
    def cancelar(self, request, pk=None):
        sessao = self.get_object()
        try:
            with transaction.atomic():
                sessao = formacao_services.cancelar_sessao_formativa(sessao)
                self._auditar(request, sessao, 'cancelada')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(sessao)

    @action(detail=True, methods=['get'])
    def palestrantes(self, request, pk=None):
        sessao = self.get_object()
        palestrantes = (
            sessao.palestrantes
            .select_related('perfil_alpinista__pessoa')
            .order_by('id')
        )
        return Response(PalestranteSessaoSerializer(
            palestrantes,
            many=True,
        ).data)

    @action(
        detail=True,
        methods=['post'],
        url_path='adicionar-palestrante',
    )
    def adicionar_palestrante(self, request, pk=None):
        sessao = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                if 'perfil_alpinista' in serializer.validated_data:
                    palestrante = (
                        formacao_services.adicionar_palestrante_alpinista(
                            sessao,
                            serializer.validated_data['perfil_alpinista'],
                        )
                    )
                else:
                    palestrante = (
                        formacao_services.adicionar_palestrante_externo(
                            sessao,
                            nome_externo=(
                                serializer.validated_data['nome_externo']
                            ),
                        )
                    )
                self._auditar(request, sessao, 'palestrante adicionado')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response(
            PalestranteSessaoSerializer(palestrante).data,
            status=status.HTTP_201_CREATED,
        )

    @action(
        detail=True,
        methods=['post'],
        url_path='remover-palestrante',
    )
    def remover_palestrante(self, request, pk=None):
        sessao = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        palestrante = get_object_or_404(
            PalestranteSessao,
            pk=serializer.validated_data['palestrante_id'],
            sessao_formativa=sessao,
        )
        try:
            with transaction.atomic():
                formacao_services.remover_palestrante(palestrante)
                self._auditar(request, sessao, 'palestrante removido')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=['post'])
    def realizar(self, request, pk=None):
        sessao = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        resultados = {
            item['palestrante_id']: item['status']
            for item in serializer.validated_data['resultados']
        }
        try:
            with transaction.atomic():
                sessao = formacao_services.registrar_realizacao_sessao(
                    sessao,
                    resultados=resultados,
                )
                self._auditar(request, sessao, 'realizada')
        except django_core_validation_error as error:
            _erro_de_dominio(error)
        return self._resposta(sessao)


class PresencaPreparatoriaCommandViewSet(
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    queryset = PresencaPreparatoria.objects.select_related(
        'reuniao__encontro',
        'trabalho__pessoa',
        'registrada_por',
    )
    serializer_class = PresencaPreparatoriaCommandSerializer
    permission_classes = [CanRegisterPreparatoryAttendance]

    def perform_create(self, serializer):
        reuniao = serializer.validated_data['reuniao']
        self.check_object_permissions(self.request, reuniao)
        with transaction.atomic():
            presenca = serializer.save(registrada_por=self.request.user)
            LogSistema.objects.create(
                usuario=self.request.user,
                acao='CREATE',
                modulo='PresencaPreparatoria',
                descricao=f'PresencaPreparatoria ID {presenca.pk} registrada.',
            )

    @action(detail=True, methods=['patch'], url_path='corrigir')
    def corrigir(self, request, pk=None):
        presenca = self.get_object()
        serializer = CorrecaoPresencaPreparatoriaCommandSerializer(
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            presenca = corrigir_presenca_preparatoria(
                presenca,
                registrada_por=request.user,
                **serializer.validated_data,
            )
            LogSistema.objects.create(
                usuario=request.user,
                acao='UPDATE',
                modulo='PresencaPreparatoria',
                descricao=f'PresencaPreparatoria ID {presenca.pk} corrigida.',
            )
        return Response(
            self.get_serializer(presenca).data,
            status=status.HTTP_200_OK,
        )


class ParticipacaoEventoViewSet(AuditedCrudViewSetMixin, viewsets.ModelViewSet):
    queryset = (
        ParticipacaoEvento.objects
        .select_related('alpinista', 'evento')
        .order_by('id')
    )
    serializer_class = ParticipacaoEventoSerializer
    permission_classes = [require_sia_roles(*EVENT_MANAGEMENT_ROLES)]
    audit_module = 'ParticipacaoEvento'

    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['evento', 'alpinista']


class MaterialViewSet(viewsets.ModelViewSet):
    queryset = Material.objects.all()
    serializer_class = MaterialSerializer
    permission_classes = [require_sia_roles(*MATERIAL_MANAGEMENT_ROLES)]

    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nome']
    ordering_fields = ['nome', 'quantidade_disponivel']

    def perform_create(self, serializer):
        with transaction.atomic():
            material = serializer.save()
            LogSistema.objects.create(
                usuario=self.request.user,
                acao='CREATE',
                modulo='Material',
                descricao=f'Material {material.pk} criado.',
            )

    def perform_update(self, serializer):
        with transaction.atomic():
            material = serializer.save()
            LogSistema.objects.create(
                usuario=self.request.user,
                acao='UPDATE',
                modulo='Material',
                descricao=f'Material {material.pk} alterado.',
            )

    def destroy(self, request, *args, **kwargs):
        material = self.get_object()
        with transaction.atomic():
            material = Material.objects.select_for_update().get(pk=material.pk)
            if material.entregas.exists():
                raise ValidationError({
                    'material': [
                        'Materiais com entregas registradas não podem ser excluídos.'
                    ]
                })
            material_pk = material.pk
            material.delete()
            LogSistema.objects.create(
                usuario=request.user,
                acao='DELETE',
                modulo='Material',
                descricao=f'Material {material_pk} excluído.',
            )
        return Response(status=status.HTTP_204_NO_CONTENT)


class EntregaMaterialViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    queryset = (
        EntregaMaterial.objects
        .select_related('material', 'alpinista')
        .all()
    )
    serializer_class = EntregaMaterialSerializer
    permission_classes = [require_sia_roles(*MATERIAL_MANAGEMENT_ROLES)]

    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['material', 'alpinista']

    def perform_create(self, serializer):
        material_id = serializer.validated_data['material'].pk
        quantidade = serializer.validated_data['quantidade']

        with transaction.atomic():
            material = Material.objects.select_for_update().get(pk=material_id)
            if quantidade > material.quantidade_disponivel:
                raise ValidationError({
                    'quantidade': ['A quantidade solicitada excede o estoque disponível.']
                })

            material.quantidade_disponivel -= quantidade
            material.save(update_fields=['quantidade_disponivel'])
            entrega = serializer.save(material=material)
            LogSistema.objects.create(
                usuario=self.request.user,
                acao='CREATE',
                modulo='EntregaMaterial',
                descricao=(
                    f'Entrega {entrega.pk} registrada para o Material '
                    f'{material.pk} e Alpinista {entrega.alpinista_id}.'
                ),
            )


@api_view(['GET'])
@permission_classes([require_sia_roles(*FICHAS_MANAGEMENT_ROLES)])
def dashboard_stats(request):
    usuario = request.user

    coordenacoes = usuario.groups.values_list('name', flat=True)
    proximos_encontros = Encontro.objects.filter(
        data_referencia__gte=timezone.localdate()
    ).order_by('data_referencia', 'id')[:3]

    dados_resposta = {
        "usuarioLogado": usuario.username,
        "coordenacoes": list(coordenacoes),
        "totalAlpinistas": Alpinista.objects.count(),
        "proximosEncontros": [
            {"nome": encontro.encontro, "data": str(encontro.data_referencia)}
            for encontro in proximos_encontros
        ]
    }

    if 'Diretoria' in coordenacoes:
        dados_resposta['visaoGeral'] = {
            "ativos": Alpinista.objects.filter(status=Alpinista.Status.ATIVO).count(),
            "pendentes": Alpinista.objects.filter(status=Alpinista.Status.PENDENTE).count(),
            "inativos": Alpinista.objects.filter(status=Alpinista.Status.INATIVO).count(),
        }
    if 'Fichas' in coordenacoes:
        dados_resposta['moduloFichas'] = {
            "fichasPendentes": Alpinista.objects.filter(
                status=Alpinista.Status.PENDENTE
            ).count(),
            "alertaFichas": "Existem novos alpinistas aguardando triagem"
        }
    if 'MME' in coordenacoes:
        dados_resposta['moduloMME'] = {
            "numVioleiros": "Número de violeiros"
        }

    return Response(dados_resposta)

class LogSistemaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = LogSistema.objects.all()
    serializer_class = LogSistemaSerializer
    permission_classes = [require_sia_roles(*FULL_ADMIN_ROLES)]

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['acao', 'modulo', 'usuario']
    search_fields = ['descricao', 'usuario__username']
