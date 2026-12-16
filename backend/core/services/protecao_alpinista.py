from django.db.models.deletion import ProtectedError

from core.models import (
    AtendimentoPreEncontro, AtribuicaoGrupoCor, ConviteEncontro,
    CoordenacaoGrupo, Frequencia, Inscricao, InscricaoEncontro,
    ItemPropostaVioleiros, PalestranteSessao, ParticipacaoEncontro,
    PreSelecaoEncontrista, TrabalhoEncontro, VinculoGrupo,
)


MENSAGEM = 'Este cadastro tem histórico registrado e não pode ser excluído. Use a situação Inativo.'


def tem_historico(instance, using):
    if instance.pessoa_id is None:
        return False
    consultas = (
        (Inscricao, 'pessoa_id'), (InscricaoEncontro, 'pessoa_id'),
        (ConviteEncontro, 'pessoa_id'), (PreSelecaoEncontrista, 'pessoa_resolvida_id'),
        (ParticipacaoEncontro, 'pessoa_id'), (TrabalhoEncontro, 'pessoa_id'),
        (AtendimentoPreEncontro, 'pessoa_id'), (AtribuicaoGrupoCor, 'pessoa_id'),
        (VinculoGrupo, 'perfil_alpinista__pessoa_id'),
        (CoordenacaoGrupo, 'perfil_alpinista__pessoa_id'),
        (Frequencia, 'perfil_alpinista__pessoa_id'),
        (PalestranteSessao, 'perfil_alpinista__pessoa_id'),
        (ItemPropostaVioleiros, 'perfil_alpinista__pessoa_id'),
    )
    return any(
        modelo.objects.using(using).filter(**{campo: instance.pessoa_id}).exists()
        for modelo, campo in consultas
    )


def proteger_historico(sender, instance, using, **kwargs):
    if tem_historico(instance, using):
        raise ProtectedError(MENSAGEM, [instance])
