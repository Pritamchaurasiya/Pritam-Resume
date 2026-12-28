from __future__ import annotations

import pytest
from django.core.cache import cache
from django.test import override_settings

from apps.analytics.models import TelemetryEvent, WebVitalMetric
from apps.arcade.models import GameScore
from apps.resume_profile.models import ProfileConfig


@pytest.mark.django_db
def test_arcade_daily_seed_anti_cheat_and_ordering(api_client):
    seed_res = api_client.get("/api/v1/games/daily-seed/")
    assert seed_res.status_code == 200
    assert seed_res.json()["seedLabel"].startswith("Seed #")

    # Anti-cheat rejects sub-80ms reaction & <6 memory moves
    bad_reaction = api_client.post(
        "/api/v1/games/scores/",
        data={"game_id": "reaction", "score": 25},
        format="json",
    )
    assert bad_reaction.status_code == 400

    bad_memory = api_client.post(
        "/api/v1/games/scores/",
        data={"game_id": "memory", "score": 2},
        format="json",
    )
    assert bad_memory.status_code == 400

    # Valid Pi Rush score computes rank_label + idempotency
    ok_rush = api_client.post(
        "/api/v1/games/scores/",
        data={
            "game_id": "pi-rush",
            "player_alias": "Pritam",
            "score": 1350,
            "accuracy": 96.5,
            "avg_reaction_ms": 280,
            "mode": "daily",
            "idempotency_key": "rush-001",
        },
        format="json",
    )
    assert ok_rush.status_code == 201
    assert ok_rush.json()["entry"]["rank_label"] == "Pi Legend"

    dup_rush = api_client.post(
        "/api/v1/games/scores/",
        data={"game_id": "pi-rush", "score": 1350, "idempotency_key": "rush-001"},
        format="json",
    )
    assert dup_rush.status_code == 200
    assert dup_rush.json()["duplicate"] is True
    assert GameScore.objects.filter(game_id="pi-rush").count() == 1

    # Lower-is-better reaction leaderboard orders ASC
    api_client.post("/api/v1/games/scores/", data={"game_id": "reaction", "score": 310}, format="json")
    api_client.post("/api/v1/games/scores/", data={"game_id": "reaction", "score": 195}, format="json")
    lb = api_client.get("/api/v1/games/reaction/leaderboard/")
    assert lb.status_code == 200
    assert lb.json()["better_direction"] == "lower"
    assert [r["score"] for r in lb.json()["results"]] == [195, 310]


@pytest.mark.django_db
def test_bilingual_assistant_and_truth_guard(api_client, seeded_db):
    hi_res = api_client.post(
        "/api/v1/assistant/ask/",
        data={"query": "LearningHub me kaun-si technologies use hui hain?", "preferred_lang": "en"},
        format="json",
    )
    assert hi_res.status_code == 200
    assert hi_res.json()["detected_lang"] == "hi"
    assert "Django" in hi_res.json()["text"]

    edu_res = api_client.post(
        "/api/v1/assistant/ask/",
        data={"query": "Where is Pritam's college and location?", "preferred_lang": "en"},
        format="json",
    )
    assert edu_res.status_code == 200
    assert edu_res.json()["detected_lang"] == "en"
    assert "Varanasi" in edu_res.json()["text"]
    assert "BCA (2025–26, Pursuing)" in edu_res.json()["text"]


@pytest.mark.django_db
def test_assistant_marks_unconfirmed_education_as_editable(api_client, seeded_db):
    ProfileConfig.objects.update(education_confirmed=False, location_confirmed=False)
    cache.clear()
    reply = api_client.post(
        "/api/v1/assistant/ask/",
        data={"query": "Which college?", "preferred_lang": "en"},
        format="json",
    ).json()
    assert "editable" in reply["text"].lower()
    assert "BCA" not in reply["text"]


@pytest.mark.django_db
def test_analytics_sendbeacon_summary_auth_and_static_safety(api_client, staff_user, tmp_path):
    # Support text/plain sendBeacon payloads
    ev = api_client.post(
        "/api/v1/analytics/events/",
        data='{"event_name":"resume_download","path":"/resume/","viewport_width":390}',
        content_type="text/plain",
    )
    assert ev.status_code == 202
    assert TelemetryEvent.objects.filter(event_name="resume_download", device_type="mobile").exists()

    vital = api_client.post(
        "/api/v1/analytics/vitals/",
        data={"metric_name": "LCP", "value": 1120.5, "rating": "good", "path": "/"},
        format="json",
    )
    assert vital.status_code == 202
    assert WebVitalMetric.objects.filter(metric_name="LCP").exists()

    # JWT auth & staff summary
    token_res = api_client.post(
        "/api/v1/auth/token/",
        data={"username": "pritam_admin", "password": "StrongPassword!2026"},
        format="json",
    )
    assert token_res.status_code == 200
    access = token_res.json()["access"]

    me_res = api_client.get("/api/v1/auth/me/", HTTP_AUTHORIZATION=f"Bearer {access}")
    assert me_res.status_code == 200
    assert me_res.json()["is_staff"] is True

    summary_res = api_client.get("/api/v1/analytics/summary/", HTTP_AUTHORIZATION=f"Bearer {access}")
    assert summary_res.status_code == 200
    assert summary_res.json()["web_vitals_p75"]["LCP"]["p75"] == 1120.5

    # Ops dashboard requires staff login
    api_client.force_login(staff_user)
    ops_res = api_client.get("/ops/")
    assert ops_res.status_code == 200
    assert "Backend Ops Dashboard" in ops_res.content.decode("utf-8")

    # Single-origin static serving blocks path traversal safely
    (tmp_path / "index.html").write_text("<h1>OK</h1>", encoding="utf-8")
    with override_settings(SERVE_PORTFOLIO_STATIC=True, PORTFOLIO_OUT_DIR=tmp_path):
        from django.http import Http404
        from django.test import RequestFactory

        from apps.core.views import serve_portfolio_static

        req = RequestFactory().get("/../../etc/passwd")
        with pytest.raises(Http404):
            serve_portfolio_static(req, "../../etc/passwd")
