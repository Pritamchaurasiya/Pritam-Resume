"""Fast deterministic settings for pytest test runs."""

from .base import *  # noqa: F403
from .base import REST_FRAMEWORK

DEBUG = False
SECRET_KEY = "test-only-deterministic-secret-key-not-used-in-production"
ALLOWED_HOSTS = ["testserver", "localhost", "127.0.0.1"]

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": ":memory:",
    }
}

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "LOCATION": "pritam-resume-test-cache",
    }
}

PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]
EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"
CELERY_TASK_ALWAYS_EAGER = True
CELERY_TASK_EAGER_PROPAGATES = True

# Keep throttles generous in general tests; rate-limit specs override explicitly
REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"] = {
    "anon": "10000/min",
    "user": "10000/min",
    "contact": "1000/min",
    "newsletter": "1000/min",
    "scores": "1000/min",
    "assistant": "1000/min",
    "blog_write": "1000/min",
    "analytics": "10000/min",
}

SERVE_PORTFOLIO_STATIC = False
ENABLE_GEMINI_ASSISTANT = False

INQUIRY_MAIL_PROVIDER = "django"
WHATSAPP_ALERTS_ENABLED = False
