"""Celery application configuration for async background tasks."""

import os

from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.local")

app = Celery("pritam_resume")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()
