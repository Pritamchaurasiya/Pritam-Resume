"""Local development settings optimized for Windows SQLite WAL + fast iteration."""

from .base import *  # noqa: F403
from .base import REST_FRAMEWORK, _env_bool

DEBUG = _env_bool("DJANGO_DEBUG", True)
ALLOWED_HOSTS = ["localhost", "127.0.0.1", "[::1]"]

# Enable DRF browsable API in local debug mode alongside ultra-fast ujson
if DEBUG:
    REST_FRAMEWORK["DEFAULT_RENDERER_CLASSES"] = (
        "apps.core.renderers.UJSONRenderer",
        "rest_framework.renderers.BrowsableAPIRenderer",
    )

SERVE_PORTFOLIO_STATIC = _env_bool("SERVE_PORTFOLIO_STATIC", True)
