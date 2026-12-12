from django.apps import AppConfig


class ArcadeConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.arcade"
    verbose_name = "Games Arcade & Leaderboards"

    def ready(self) -> None:
        from . import signals  # noqa: F401
