"""ASGI config supporting Daphne HTTP/1.1 + Channels WebSockets/async."""

import os

from channels.routing import ProtocolTypeRouter, URLRouter
from channels.security.websocket import OriginValidator
from django.conf import settings
from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.local")

django_asgi_app = get_asgi_application()

import apps.arcade.routing  # noqa: E402


def _build_ws_allowed_origins() -> list[str]:
    """Allow exact CORS frontend origins plus same-host origins (never wildcard)."""
    origins: list[str] = []
    for origin in getattr(settings, "CORS_ALLOWED_ORIGINS", []):
        if origin and origin != "*" and origin not in origins:
            origins.append(origin)
    for host in getattr(settings, "ALLOWED_HOSTS", []):
        if not host or host == "*":
            continue
        for scheme in ("https", "http"):
            candidate = f"{scheme}://{host}"
            if candidate not in origins:
                origins.append(candidate)
    return origins


# Warm URL resolver & DRF OpenAPI imports at startup so first /healthz/ is <10ms
try:
    from django.urls import get_resolver

    get_resolver()
except Exception:
    pass

application = ProtocolTypeRouter(
    {
        "http": django_asgi_app,
        "websocket": OriginValidator(
            URLRouter(apps.arcade.routing.websocket_urlpatterns),
            _build_ws_allowed_origins(),
        ),
    }
)
