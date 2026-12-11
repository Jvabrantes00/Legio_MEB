import json

from cryptography.fernet import Fernet, InvalidToken
from django.conf import settings
from django.db.models import OuterRef, Subquery

from core.models import DadosCuidadoInscricao, InscricaoEncontro, Pessoa, VersaoQuadranteSaude


MAX_SAUDE_BYTES = 2 * 1024 * 1024
MOTIVOS = {
    'cuidado_encontro': 'Cuidado durante o Encontro',
    'preparacao_encontro': 'Preparação do Encontro',
    'emergencia': 'Emergência',
    'suporte_tecnico': 'Suporte técnico',
}
CAMPOS = (
    'possui_alergias', 'alergias', 'possui_restricoes_intolerancias',
    'restricoes_intolerancias', 'usa_medicamentos', 'medicamentos',
    'horarios_medicamentos', 'observacoes_medicamentos', 'neurodivergencia_apoio',
    'neurodivergencia_condicao', 'necessidades_apoio', 'sensibilidades_desconfortos',
    'o_que_ajuda', 'outras_informacoes',
)


class SaudeIndisponivel(Exception):
    def __init__(self):
        super().__init__('Dados de saúde indisponíveis.')


def chave():
    try:
        return Fernet(settings.SIA_QUADRANTE_SAUDE_KEY.encode('ascii'))
    except (AttributeError, TypeError, ValueError, UnicodeError):
        raise SaudeIndisponivel() from None


def ler(versao):
    registro = VersaoQuadranteSaude.objects.filter(versao=versao).first()
    if registro is None:
        return None
    try:
        return json.loads(chave().decrypt(bytes(registro.conteudo)).decode('utf-8'))
    except (InvalidToken, TypeError, ValueError, UnicodeError, SaudeIndisponivel):
        raise SaudeIndisponivel() from None


def coletar(encontro, snapshot):
    inscricao = InscricaoEncontro.objects.filter(
        encontro=encontro, pessoa_id=OuterRef('pk'), status='enviada',
    ).order_by('pk')
    pessoas = Pessoa.objects.filter(
        pk__in=[p['pessoa_id'] for p in snapshot['encontristas']],
    ).annotate(inscricao_escolhida=Subquery(inscricao.values('pk')[:1]))
    inscricoes = dict(pessoas.values_list('inscricao_escolhida', 'pk'))
    cuidados = DadosCuidadoInscricao.objects.filter(
        inscricao_id__in=[pk for pk in inscricoes if pk is not None],
    ).values('inscricao_id', *CAMPOS)
    encontristas = {}
    for cuidado in cuidados:
        pessoa_id = inscricoes[cuidado.pop('inscricao_id')]
        encontristas[str(pessoa_id)] = cuidado
    return {'versao_formato': 1, 'encontristas': encontristas}


def cifrar(conteudo, fernet):
    from core.services.quadrante import LimiteQuadrante

    claro = json.dumps(conteudo, ensure_ascii=False).encode('utf-8')
    if len(claro) > MAX_SAUDE_BYTES:
        raise LimiteQuadrante({'codigo': 'limite_excedido', 'limite': 'saude_bytes', 'maximo': MAX_SAUDE_BYTES})
    return fernet.encrypt(claro)
