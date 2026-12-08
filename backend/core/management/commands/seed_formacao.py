import os
from datetime import date, datetime, timezone as dt_timezone

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import connection, transaction

from core.management.commands.seed_demo import (
    DEMO_PERSON_NAMES,
    _dataset_exists_and_is_complete,
    _demo_person_email,
)
from core.models import (
    Encontro, PalestranteSessao, ParticipacaoEncontro, PerfilAlpinista,
    Pessoa, RoleEquipeEncontro, SessaoFormativa, TemplateEquipeEncontro,
    TemplateRoleEquipe, TrabalhoEncontro,
)
from core.services.encontros import (
    adiar_encontro, cancelar_encontro, criar_encontro_com_agenda,
    finalizar_encontro, iniciar_encontro, iniciar_preparacao, oficializar_agenda,
)
from core.services.formacoes import (
    adicionar_palestrante_alpinista, adicionar_palestrante_externo,
    cancelar_sessao_formativa, criar_sessao_formativa,
    registrar_realizacao_sessao,
)
from core.services.participacoes import registrar_resultado_participacao, responder_convite
from core.services.trabalhos import (
    criar_convite_trabalho, iniciar_trabalho_confirmado,
    preparar_equipes_encontro, registrar_resultado_trabalho,
)
from core.models import ConviteEncontro


ESPECIFICACOES = (
    ('[DEMO] Escalada Formação em Andamento 2027', Encontro.Tipo.ESCALADA, 3, 0, 0),
    ('[DEMO] Escalada Formação Finalizada 2026', Encontro.Tipo.ESCALADA, 5, 2, 12),
    ('[DEMO] Escalada Formação Adiada 2027', Encontro.Tipo.ESCALADA, 1, 0, 0),
    ('[DEMO] Escalada Formação Cancelada 2027', Encontro.Tipo.ESCALADA, 1, 0, 0),
    ('[DEMO] Acampamento sem Formação 2027', Encontro.Tipo.ACAMPAMENTO, 0, 0, 0),
)
TEMAS = (
    'PALESTRA_SER_PESSOA', 'PALESTRA_VALORES_CONTRAVALORES',
    'PALESTRA_AMOR_DE_DEUS', 'PALESTRA_JESUS_CRISTO',
    'PALESTRA_AMOR_DE_MARIA',
)
INSTANTE = datetime(2026, 6, 1, 12, tzinfo=dt_timezone.utc)


def _nome_do_banco():
    return connection.settings_dict['NAME']


def _classificar():
    titulos = [item[0] for item in ESPECIFICACOES]
    encontrados = Encontro.objects.filter(encontro__in=titulos)
    if not encontrados.exists():
        return False
    if encontrados.count() != len(ESPECIFICACOES):
        raise CommandError('Dataset de formação parcial ou divergente; nada foi alterado.')
    for titulo, tipo, sessoes, trabalhos, participacoes in ESPECIFICACOES:
        encontro = encontrados.filter(
            encontro=titulo, tipo=tipo, modelo_equipes=Encontro.ModeloEquipes.CANONICO,
        ).first()
        if (encontro is None
                or SessaoFormativa.objects.filter(encontro=encontro).count() < sessoes
                or TrabalhoEncontro.objects.filter(encontro=encontro).count() < trabalhos
                or ParticipacaoEncontro.objects.filter(encontro=encontro).count() < participacoes):
            raise CommandError('Dataset de formação parcial ou divergente; nada foi alterado.')
    return True


def _criar_encontro(especificacao, ano):
    titulo, tipo, *_ = especificacao
    dia = date(ano, 6, 1)
    encontro = criar_encontro_com_agenda(
        encontro=titulo, tipo=tipo, data_referencia=dia,
        data_exato=dia.isoformat(), local='[DEMO] Local fictício',
        dias=[{'ordem': 1, 'data': dia, 'rotulo': 'Dia demo'}],
    )
    Encontro.objects.filter(pk=encontro.pk).update(modelo_equipes=Encontro.ModeloEquipes.CANONICO)
    encontro.modelo_equipes = Encontro.ModeloEquipes.CANONICO
    oficializar_agenda(encontro, momento=INSTANTE)
    return encontro


def _sessao(encontro, tema, perfil=None, externo=False):
    sessao = criar_sessao_formativa(encontro=encontro, tema_codigo=tema)
    palestrantes = []
    if perfil is not None:
        palestrantes.append(adicionar_palestrante_alpinista(sessao, perfil))
    if externo:
        palestrantes.append(adicionar_palestrante_externo(sessao, nome_externo='[DEMO] Palestrante Externo'))
    return sessao, palestrantes


def _criar_dataset():
    # O service de snapshots copia todos os modelos ativos; limite explícito.
    modelos = TemplateEquipeEncontro.objects.filter(tipo_encontro=Encontro.Tipo.ESCALADA, ativo=True)
    pares = set(modelos.values_list('codigo', 'nome'))
    esperados = {('coordenacao-geral', '[DEMO] Coordenação Geral'),
                 ('demo-acolhida', '[DEMO] Acolhida'), ('violeiros', '[DEMO] Violeiros')}
    if pares != esperados or modelos.count() != 3 or TemplateRoleEquipe.objects.filter(
        template_equipe__in=modelos, ativo=True,
    ).count() != 6:
        raise CommandError('Modelos ativos de Escalada não correspondem aos modelos demo esperados.')
    pessoas = [Pessoa.objects.get(nome=nome, email=_demo_person_email(i))
               for i, nome in enumerate(DEMO_PERSON_NAMES[:12], start=1)]
    perfis = [PerfilAlpinista.objects.get(pessoa=pessoa) for pessoa in pessoas[:3]]
    encontros = [_criar_encontro(spec, ano) for spec, ano in zip(
        ESPECIFICACOES, (2027, 2026, 2027, 2027, 2027), strict=True,
    )]
    andamento, finalizado, adiado, cancelado, _ = encontros
    iniciar_preparacao(andamento)
    iniciar_encontro(andamento)
    _sessao(andamento, TEMAS[0])
    _sessao(andamento, TEMAS[1], perfis[0])
    _sessao(andamento, TEMAS[2], perfis[1], externo=True)

    iniciar_preparacao(finalizado)
    iniciar_encontro(finalizado)
    preparar_equipes_encontro(finalizado)
    for pessoa, codigo in zip(pessoas[:2], ('demo-coordenador-geral', 'demo-apoio-coordenacao'), strict=True):
        role = RoleEquipeEncontro.objects.get(equipe_encontro__encontro=finalizado, codigo=codigo)
        convite = criar_convite_trabalho(pessoa=pessoa, encontro=finalizado, role_proposta=role, confirmar_avisos=True)
        responder_convite(convite, status=ConviteEncontro.Status.CONFIRMADO)
        trabalho = iniciar_trabalho_confirmado(convite, confirmar_avisos=True)
        registrar_resultado_trabalho(trabalho, status=TrabalhoEncontro.Status.TRABALHOU, momento=INSTANTE)
    for pessoa in pessoas:
        registrar_resultado_participacao(pessoa=pessoa, encontro=finalizado,
            resultado=ParticipacaoEncontro.Resultado.CONCLUIU, momento=INSTANTE)
    sessoes = [_sessao(finalizado, TEMAS[i], perfis[i % 3], externo=(i == 0)) for i in range(4)]
    cancelada, _ = _sessao(finalizado, TEMAS[4])
    cancelar_sessao_formativa(cancelada)
    for sessao, palestrantes in sessoes[:3]:
        resultados = {item.pk: PalestranteSessao.Status.MINISTROU for item in palestrantes}
        if len(palestrantes) == 2:
            resultados[palestrantes[1].pk] = PalestranteSessao.Status.NAO_MINISTROU
        registrar_realizacao_sessao(sessao, resultados=resultados, momento=INSTANTE)
    finalizar_encontro(finalizado)
    _sessao(adiado, TEMAS[0])
    adiar_encontro(adiado, momento=INSTANTE)
    _sessao(cancelado, TEMAS[0])
    cancelar_encontro(cancelado)
    return encontros


class Command(BaseCommand):
    help = 'Cria cenários fictícios de formação em banco descartável.'

    def add_arguments(self, parser):
        parser.add_argument('--confirmar-banco', required=True)

    def handle(self, *args, **options):
        nome = _nome_do_banco()
        if (not settings.DEBUG or os.getenv('SIA_ENVIRONMENT', '').strip().lower() != 'development'
                or not isinstance(nome, str) or not nome.endswith('_homolog')
                or nome != options['confirmar_banco']):
            raise CommandError('Banco ou ambiente não autorizado para seed_formacao.')
        with transaction.atomic():
            if _classificar():
                self.stdout.write('Dataset de formação já existe; nada foi alterado.')
            else:
                if not _dataset_exists_and_is_complete():
                    raise CommandError('O dataset seed_demo completo é obrigatório.')
                _criar_dataset()
                self.stdout.write('Dataset de formação criado.')
            encontros = list(Encontro.objects.filter(encontro__in=[x[0] for x in ESPECIFICACOES]).order_by('pk'))
            self.stdout.write(f'Encontros: {len(encontros)}; sessões: {SessaoFormativa.objects.filter(encontro__in=encontros).count()}; trabalhos: {TrabalhoEncontro.objects.filter(encontro__in=encontros).count()}; participações: {ParticipacaoEncontro.objects.filter(encontro__in=encontros).count()}')
            for encontro in encontros:
                self.stdout.write(f'{encontro.encontro} | id={encontro.pk} | status={encontro.status}')
