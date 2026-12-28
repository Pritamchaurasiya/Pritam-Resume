from __future__ import annotations

import importlib
import re
from types import SimpleNamespace

import pytest
from django.apps import apps
from django.db import connection

from apps.resume_profile import facts_2026_12 as facts
from apps.resume_profile.models import ProfileConfig

migration = importlib.import_module("apps.resume_profile.migrations.0003_current_profile_facts")


def _upgrade() -> None:
    migration.update_profile(apps, SimpleNamespace(connection=connection))


def _profile() -> ProfileConfig:
    return ProfileConfig.objects.get(slug="pritam-primary")


def _rewind_to_previous_seed() -> None:
    """Put a freshly seeded profile back to what the previous seed command wrote."""
    profile = _profile()
    ProfileConfig.objects.filter(pk=profile.pk).update(
        **{field: before for field, (before, _) in facts.PROFILE_TEXT.items()},
        location_value=facts.OLD_LOCATION,
        location_confirmed=False,
        availability_value=facts.OLD_AVAILABILITY,
        availability_confirmed=False,
        education_confirmed=False,
    )
    profile.education_entries.update(**facts.OLD_EDUCATION, confirmed=False)
    profile.experience_items.filter(entry_type="employment").delete()
    for group in profile.skill_groups.all():
        group.items = facts.SKILLS[group.key][0]
        group.save()
    for capability in profile.capabilities.all():
        capability.title, capability.project_stack = facts.CAPABILITIES[capability.number][0]
        capability.save()
    profile.now_items.filter(label="Open To").update(title=facts.OLD_OPEN_TO_TITLE)
    profile.faq_items.filter(answer=facts.FAQ_ANSWER).update(answer=facts.OLD_FAQ_ANSWER)


@pytest.mark.django_db
def test_migration_updates_a_previously_seeded_profile_once(seeded_db):
    _rewind_to_previous_seed()
    _upgrade()

    profile = _profile()
    assert profile.location_value == "Varanasi, UP, India"
    assert profile.location_confirmed and profile.availability_confirmed
    assert profile.education_confirmed
    assert profile.certifications_note == "NIELIT O-Level (Grade C)"
    assert [e.program for e in profile.education_entries.all()] == ["BCA"]
    assert profile.experience_items.first().role == facts.EMPLOYMENT["role"]
    for group in profile.skill_groups.all():
        assert group.items == facts.SKILLS[group.key][1]
    assert [c.title for c in profile.capabilities.all()] == [
        current["title"] for _, current in facts.CAPABILITIES.values()
    ]
    assert profile.now_items.get(label="Open To").title == facts.OPEN_TO["title"]
    assert profile.faq_items.filter(answer=facts.FAQ_ANSWER).count() == 1

    stamp = profile.updated_at
    _upgrade()
    assert _profile().updated_at == stamp
    assert _profile().experience_items.filter(entry_type="employment").count() == 1


@pytest.mark.django_db
def test_migration_keeps_admin_edits_and_does_not_repeat_a_job(seeded_db):
    _rewind_to_previous_seed()
    profile = _profile()
    ProfileConfig.objects.filter(pk=profile.pk).update(
        location_value="Lucknow", professional_summary="My own summary."
    )
    profile.skill_groups.filter(key="languages").update(items=["Python"])
    profile.experience_items.create(
        role="Developer at Shubham Infotech", context="Added in admin", period="2025"
    )
    _upgrade()

    profile = _profile()
    assert profile.location_value == "Lucknow"
    assert profile.location_confirmed is False
    assert profile.professional_summary == "My own summary."
    assert profile.skill_groups.get(key="languages").items == ["Python"]
    assert profile.experience_items.filter(role__icontains=facts.EMPLOYER).count() == 1


@pytest.mark.django_db
def test_resume_exports_fit_one_page_without_repeating_entries(api_client, seeded_db):
    pdf = api_client.get("/api/v1/resume/pdf/").content
    assert len(re.findall(rb"/Type /Page\b", pdf)) == 1

    text = api_client.get("/api/v1/resume/txt/").content.decode("utf-8")
    assert "Creator & Developer — LearningHub" not in text
    assert "BCA (2025–26) — Pursuing" in text
    assert "Certification: NIELIT O-Level (Grade C)" in text

    exported = api_client.get("/api/v1/resume/json-resume/").json()
    assert [job["position"] for job in exported["work"]][0] == facts.EMPLOYMENT["role"]
    assert exported["certificates"] == [{"name": "NIELIT O-Level (Grade C)"}]

    html = api_client.get("/resume/live/").content.decode("utf-8")
    assert "Creator &amp; Developer — LearningHub" not in html
    assert "Certification: NIELIT O-Level (Grade C)" in html
