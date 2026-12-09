from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.db.models import Q

from core.models import AtribuicaoGrupoCor, ConviteEncontro, Encontro, GrupoCorEncontro, ParticipacaoEncontro, Pessoa
from core.services.auditoria_encontros import registrar_evento_auditoria_encontro
from core.services.modelo_equipes import exigir_canonico


def validar_encontro(encontro, *, escrita=False):
    exigir_canonico(encontro)
    if encontro.tipo not in (Encontro.Tipo.ESCALADA, Encontro.Tipo.ESPPA):
        raise ValidationError('Tipo de Encontro não admite grupos por cores.')
    if escrita and encontro.status not in (Encontro.Status.AGENDADO, Encontro.Status.EM_PREPARACAO, Encontro.Status.EM_ANDAMENTO, Encontro.Status.FINALIZADO):
        raise ValidationError('Status de Encontro não permite alterações.')


def elegiveis(encontro):
    confirmados = ConviteEncontro.objects.filter(encontro=encontro, finalidade='participar', status='confirmado').values('pessoa_id')
    excluidos = ParticipacaoEncontro.objects.filter(encontro=encontro, resultado__in=('faltou', 'desistiu')).values('pessoa_id')
    concluidos = ParticipacaoEncontro.objects.filter(encontro=encontro, resultado='concluiu').values('pessoa_id')
    return Pessoa.objects.filter((Q(pk__in=confirmados) & ~Q(pk__in=excluidos)) | Q(pk__in=concluidos))


def _bloquear(encontro_id):
    encontro = Encontro.objects.select_for_update().get(pk=encontro_id)
    validar_encontro(encontro, escrita=True)
    return encontro


def _auditar(encontro, ator, fato, objeto_id, anterior, novo, *, entidade='grupo_cor'):
    registrar_evento_auditoria_encontro(
        encontro=encontro, ator=ator, fato=fato, entidade=entidade, objeto_id=objeto_id,
        valor_anterior=anterior, valor_novo=novo,
        campos_permitidos={'grupo_id', 'pessoa_id', 'nome', 'cor'},
    )


def _dados(grupo):
    return {'grupo_id': grupo.pk, 'nome': grupo.nome, 'cor': grupo.cor}


@transaction.atomic
def criar(encontro, *, nome, cor, ator):
    encontro = _bloquear(encontro.pk)
    grupo = GrupoCorEncontro(encontro=encontro, nome=nome, cor=cor)
    grupo.full_clean()
    try:
        with transaction.atomic():
            grupo.save()
    except IntegrityError as error:
        raise ValidationError('Nome ou cor já utilizado neste Encontro.') from error
    _auditar(encontro, ator, 'grupo_cor.criado', grupo.pk, {}, _dados(grupo))
    return grupo


@transaction.atomic
def editar(grupo, *, ator, **dados):
    encontro = _bloquear(grupo.encontro_id)
    grupo = GrupoCorEncontro.objects.get(pk=grupo.pk, encontro=encontro)
    anterior = _dados(grupo)
    for campo in ('nome', 'cor'):
        if campo in dados:
            setattr(grupo, campo, dados[campo])
    grupo.full_clean()
    if anterior != _dados(grupo):
        try:
            with transaction.atomic():
                grupo.save()
        except IntegrityError as error:
            raise ValidationError('Nome ou cor já utilizado neste Encontro.') from error
        _auditar(encontro, ator, 'grupo_cor.editado', grupo.pk, anterior, _dados(grupo))
    return grupo


@transaction.atomic
def remover(grupo, *, ator):
    encontro = _bloquear(grupo.encontro_id)
    grupo = GrupoCorEncontro.objects.get(pk=grupo.pk, encontro=encontro)
    atribuicoes = AtribuicaoGrupoCor.objects.filter(grupo=grupo)
    if atribuicoes.filter(pessoa__in=elegiveis(encontro)).exists():
        raise ValidationError('Grupo possui pessoas elegíveis.')
    for atribuicao in atribuicoes.iterator():
        _auditar(encontro, ator, 'grupo_cor.retirado', atribuicao.pk, {'grupo_id': grupo.pk, 'pessoa_id': atribuicao.pessoa_id}, {}, entidade='atribuicao_grupo_cor')
        atribuicao.delete()
    dados = _dados(grupo)
    grupo.delete()
    _auditar(encontro, ator, 'grupo_cor.removido', dados['grupo_id'], dados, {})


@transaction.atomic
def atribuir(encontro, pessoa, grupo, *, ator):
    encontro = _bloquear(encontro.pk)
    if grupo is not None and grupo.encontro_id != encontro.pk:
        raise ValidationError('Grupo pertence a outro Encontro.')
    if grupo is not None and not GrupoCorEncontro.objects.filter(pk=grupo.pk, encontro=encontro).exists():
        raise ValidationError('Grupo não encontrado.')
    if grupo is not None and not elegiveis(encontro).filter(pk=pessoa.pk).exists():
        raise ValidationError('Pessoa não elegível neste Encontro.')
    atribuicao = AtribuicaoGrupoCor.objects.filter(encontro=encontro, pessoa=pessoa).first()
    anterior_id = atribuicao.grupo_id if atribuicao else None
    novo_id = grupo.pk if grupo else None
    if anterior_id == novo_id:
        return
    if grupo is None:
        objeto_id = atribuicao.pk
        atribuicao.delete()
    elif atribuicao:
        atribuicao.grupo = grupo
        atribuicao.save(update_fields=['grupo', 'atualizado_em'])
        objeto_id = atribuicao.pk
    else:
        atribuicao = AtribuicaoGrupoCor.objects.create(encontro=encontro, pessoa=pessoa, grupo=grupo)
        objeto_id = atribuicao.pk
    _auditar(encontro, ator, 'grupo_cor.atribuicao', objeto_id, {'pessoa_id': pessoa.pk, 'grupo_id': anterior_id}, {'pessoa_id': pessoa.pk, 'grupo_id': novo_id}, entidade='atribuicao_grupo_cor')
