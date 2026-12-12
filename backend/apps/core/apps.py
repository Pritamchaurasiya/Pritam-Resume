from django.apps import AppConfig
from django.db.backends.signals import connection_created


class CoreConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.core"
    verbose_name = "Core Infrastructure"

    def ready(self) -> None:
        from .db import configure_sqlite_connection

        connection_created.connect(configure_sqlite_connection)
