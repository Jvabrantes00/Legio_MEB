from django.apps import AppConfig


class CoreConfig(AppConfig):
    name = 'core'

    def ready(self):
        from django.db.models.signals import pre_delete
        from .models import Alpinista
        from .services.protecao_alpinista import proteger_historico

        pre_delete.connect(proteger_historico, sender=Alpinista, dispatch_uid='core.proteger_historico_alpinista')
