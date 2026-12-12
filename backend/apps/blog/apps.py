from django.apps import AppConfig


class BlogConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.blog"
    verbose_name = "Blog Search & Engagement"

    def ready(self) -> None:
        from . import signals  # noqa: F401
