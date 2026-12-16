from django.contrib import admin
from django.contrib.auth.admin import GroupAdmin, UserAdmin
from django.contrib.auth.models import Group, User

from .models import (
    Alpinista,
    Encontro,
    Evento,
    FuncaoEncontro,
    ParticipacaoEvento,
    VinculoEncontroLegado as ParticipacaoEncontro,
)


class TechnicalAdminSite(admin.AdminSite):
    """Django Admin reserved for the technical superuser boundary."""

    site_header = 'Administração técnica do SIA'

    def has_permission(self, request):
        user = request.user
        return bool(user.is_active and user.is_superuser)


technical_admin_site = TechnicalAdminSite(name='technical_admin')
technical_admin_site.register(User, UserAdmin)
technical_admin_site.register(Group, GroupAdmin)


@admin.register(Alpinista, site=technical_admin_site)
class AlpinistaAdmin(admin.ModelAdmin):
    def get_deleted_objects(self, objs, request):
        from .services.protecao_alpinista import MENSAGEM, tem_historico

        deleted, model_count, perms_needed, protected = super().get_deleted_objects(objs, request)
        for obj in objs:
            if tem_historico(obj, obj._state.db):
                protected.append(MENSAGEM)
        return deleted, model_count, perms_needed, protected


@admin.register(Encontro, site=technical_admin_site)
class EncontroAdmin(admin.ModelAdmin):
    readonly_fields = ('modelo_equipes',)
technical_admin_site.register(Evento)
technical_admin_site.register(ParticipacaoEncontro)
technical_admin_site.register(ParticipacaoEvento)
technical_admin_site.register(FuncaoEncontro)

