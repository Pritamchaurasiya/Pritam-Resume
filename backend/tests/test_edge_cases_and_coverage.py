"""Expanded edge-case, error-envelope, ujson, static serving, and assistant coverage tests."""

from __future__ import annotations

import datetime
import decimal
import uuid

import pytest
from django.test import RequestFactory, override_settings
from django.utils.translation import gettext_lazy as _

from apps.assistant.engine import answer_with_optional_gemini
from apps.core.renderers import UJSONRenderer
from apps.core.views import serve_portfolio_static


def test_ujson_renderer_handles_special_types_and_none():
    renderer = UJSONRenderer()
    assert renderer.render(None) == b""
    rendered = renderer.render(
        {
            "id": uuid.UUID("12345678-1234-5678-1234-567812345678"),
            "amount": decimal.Decimal("42.5"),
            "date": datetime.date(2026, 12, 12),
            "lazy": _("Hello"),
            "tags": {"django"},
            "raw": b"ok",
        }
    )
    assert b"12345678-1234-5678-1234-567812345678" in rendered
    assert b"42.5" in rendered
    assert b"2026-12-12" in rendered


@pytest.mark.django_db
def test_assistant_all_intents_and_gemini_fallback(api_client, seeded_db):
    queries = [
        ("", "en"),
        ("Show me Pritam's GitHub repo", "en"),
        ("Unse contact kaise karein?", "hi"),
        ("Download resume PDF", "en"),
        ("What is LearningHub?", "en"),
        ("Tell me about arcade games", "en"),
        ("Show recent blog articles", "en"),
        ("Who is Pritam?", "en"),
    ]
    for query, lang in queries:
        res = api_client.post(
            "/api/v1/assistant/ask/",
            data={"query": query, "preferred_lang": lang},
            format="json",
        )
        assert res.status_code == 200
        assert res.json()["text"]

    # When Gemini is enabled without valid SDK/network, fallback stays safe
    with override_settings(ENABLE_GEMINI_ASSISTANT=True, GEMINI_API_KEY="invalid-local-test-key"):
        reply = answer_with_optional_gemini("What is LearningHub?", "en")
        assert reply["source"] in {"db_rules", "gemini_grounded"}
        assert reply["text"]


@pytest.mark.django_db
def test_error_envelope_and_arcade_edge_cases(api_client):
    # Malformed JSON triggers UJSONParser ParseError formatted by custom_exception_handler
    bad_json = api_client.post("/api/v1/assistant/ask/", data="{bad", content_type="application/json")
    assert bad_json.status_code == 400
    assert "error" in bad_json.json()

    assert api_client.get("/api/v1/games/unknown-game/leaderboard/").status_code == 404
    assert api_client.post("/api/v1/games/scores/", data={"game_id": "orbit", "score": 999999}, format="json").status_code == 400
    assert api_client.post("/api/v1/games/scores/", data={"game_id": "pi-rush", "score": 999999}, format="json").status_code == 400


def test_single_origin_static_serving_routes_and_headers(tmp_path):
    (tmp_path / "index.html").write_text("<h1>Home</h1>", encoding="utf-8")
    (tmp_path / "404.html").write_text("<h1>Missing</h1>", encoding="utf-8")
    (tmp_path / "work").mkdir()
    (tmp_path / "work" / "index.html").write_text("<h1>Work</h1>", encoding="utf-8")
    (tmp_path / "_next" / "static").mkdir(parents=True)
    (tmp_path / "_next" / "static" / "app.js").write_text("console.log(1);", encoding="utf-8")
    (tmp_path / "blog" / "__next.blog").mkdir(parents=True)
    (tmp_path / "blog" / "__next.blog" / "__PAGE__.txt").write_text("rsc", encoding="utf-8")

    rf = RequestFactory()
    with override_settings(SERVE_PORTFOLIO_STATIC=True, PORTFOLIO_OUT_DIR=tmp_path):
        home_res = serve_portfolio_static(rf.get("/"), "")
        assert home_res.status_code == 200

        work_res = serve_portfolio_static(rf.get("/work/"), "work/")
        assert work_res.status_code == 200

        rsc_res = serve_portfolio_static(rf.get("/blog/__next.blog.__PAGE__.txt"), "blog/__next.blog.__PAGE__.txt")
        assert rsc_res.status_code == 200

        chunk_res = serve_portfolio_static(rf.get("/_next/static/app.js"), "_next/static/app.js")
        assert chunk_res.status_code == 200
        assert "immutable" in chunk_res["Cache-Control"]

        miss_res = serve_portfolio_static(rf.get("/missing-page/"), "missing-page/")
        assert miss_res.status_code == 404
