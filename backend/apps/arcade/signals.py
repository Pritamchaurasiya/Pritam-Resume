from __future__ import annotations

from typing import Any

from django.db.models.signals import post_delete, post_save

from apps.core.cache import bump_namespace_version

from .models import GameScore


def _invalidate_arcade_cache(sender: Any, **kwargs: Any) -> None:
    bump_namespace_version("arcade")


post_save.connect(_invalidate_arcade_cache, sender=GameScore)
post_delete.connect(_invalidate_arcade_cache, sender=GameScore)
