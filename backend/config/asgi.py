"""ASGI config supporting Daphne HTTP/1.1 + Channels WebSockets/async."""

import os

from channels.routing import ProtocolTypeRouter
from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.local")

django_asgi_app = get_asgi_application()

# Warm URL resolver & DRF OpenAPI imports at startup so first /healthz/ is <10ms
try:
    from django.urls import get_resolver

    get_resolver()
except Exception:
    pass

application = ProtocolTypeRouter(
    {
        "http": django_asgi_app,
    }
)
