from __future__ import annotations

from typing import Any

from django.db.models.signals import post_delete, post_save

from apps.core.cache import bump_namespace_version

from .models import BlogPost, PostComment


def _invalidate_blog_cache(sender: Any, **kwargs: Any) -> None:
    bump_namespace_version("blog")
    bump_namespace_version("assistant")


for _m in (BlogPost, PostComment):
    post_save.connect(_invalidate_blog_cache, sender=_m)
    post_delete.connect(_invalidate_blog_cache, sender=_m)
