"""Signal-driven O(1) cache invalidation whenever resume or project data changes."""

from __future__ import annotations

from typing import Any

from django.db.models.signals import post_delete, post_save

from apps.core.cache import bump_namespace_version

from .models import (
    ApproachStep,
    Capability,
    EducationEntry,
    ExperienceItem,
    FaqItem,
    LearningNote,
    NowItem,
    Principle,
    ProfileConfig,
    Project,
    SkillGroup,
    Testimonial,
    UseItem,
)

_TRACKED_MODELS = (
    ProfileConfig,
    EducationEntry,
    ExperienceItem,
    SkillGroup,
    Project,
    Principle,
    Capability,
    ApproachStep,
    NowItem,
    UseItem,
    LearningNote,
    FaqItem,
    Testimonial,
)


def _invalidate_resume_cache(sender: Any, **kwargs: Any) -> None:
    bump_namespace_version("resume_profile")
    bump_namespace_version("assistant")


for _model in _TRACKED_MODELS:
    post_save.connect(_invalidate_resume_cache, sender=_model)
    post_delete.connect(_invalidate_resume_cache, sender=_model)
