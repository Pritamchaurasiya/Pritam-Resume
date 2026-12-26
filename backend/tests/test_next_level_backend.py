"""Tests for Channels live arcade WebSockets, SVG QR generation, and cached ETag endpoints."""

from __future__ import annotations

import hashlib
import xml.etree.ElementTree as ET
from unittest.mock import patch

import pytest
from channels.db import database_sync_to_async
from channels.testing import WebsocketCommunicator
from django.conf import settings
from django.core.cache import cache

from apps.arcade.models import GameScore
from apps.blog.models import BlogPost, PostComment
from apps.resume_profile.models import Project
from apps.resume_profile.pdf import render_resume_qr_svg
from config.asgi import application


def test_channel_layers_defaults_cleanly_to_in_memory():
    assert "default" in settings.CHANNEL_LAYERS
    assert settings.CHANNEL_LAYERS["default"]["BACKEND"] == "channels.layers.InMemoryChannelLayer"


@pytest.mark.django_db
def test_resume_qr_svg_endpoint_caching_and_etag_304(api_client, django_assert_num_queries):
    target_url = "https://pritam-resume.pages.dev/resume/live/"
    svg_bytes = render_resume_qr_svg(target_url)
    assert isinstance(svg_bytes, bytes)
    assert b"<svg" in svg_bytes
    assert b"</svg>" in svg_bytes
    root = ET.fromstring(svg_bytes)
    assert root.tag.endswith("svg")

    digest = hashlib.sha256(target_url.encode("utf-8")).hexdigest()
    assert cache.get(f"resume_qr_svg:{digest}") == svg_bytes

    # Cached bytes returned on subsequent call without re-rendering
    with patch("apps.resume_profile.pdf.QrCodeWidget", side_effect=AssertionError("Should hit cache")):
        assert render_resume_qr_svg(target_url) == svg_bytes

    # Endpoint returns image/svg+xml + ETag + Cache-Control, then 304 on If-None-Match
    with django_assert_num_queries(0):
        res = api_client.get("/api/v1/resume/qr/")
    assert res.status_code == 200
    assert res["Content-Type"] == "image/svg+xml"
    assert res["Cross-Origin-Resource-Policy"] == "cross-origin"
    assert "ETag" in res.headers
    assert "Cache-Control" in res.headers
    assert b"<svg" in res.content

    with django_assert_num_queries(0):
        res_304 = api_client.get("/api/v1/resume/qr/", HTTP_IF_NONE_MATCH=res.headers["ETag"])
    assert res_304.status_code == 304
    assert res_304["ETag"] == res.headers["ETag"]


@pytest.mark.django_db
def test_projects_cached_filters_etag_304_and_signal_invalidation(
    api_client,
    seeded_db,
    django_assert_num_queries,
):
    # Cold list query hits DB, warms versioned cache, returns ETag
    res1 = api_client.get("/api/v1/projects/")
    assert res1.status_code == 200
    assert res1.json()["count"] == 4
    etag1 = res1.headers["ETag"]
    assert "Cache-Control" in res1.headers

    # Warm hit & conditional 304 hit zero DB queries
    with django_assert_num_queries(0):
        res_warm = api_client.get("/api/v1/projects/")
    assert res_warm.status_code == 200
    assert res_warm.headers["ETag"] == etag1

    with django_assert_num_queries(0):
        res_304 = api_client.get("/api/v1/projects/", HTTP_IF_NONE_MATCH=etag1)
    assert res_304.status_code == 304
    assert res_304["ETag"] == etag1

    # Preserves all query filters accurately
    cat_res = api_client.get("/api/v1/projects/?category=open-source")
    assert cat_res.status_code == 200
    assert cat_res.json()["count"] == 2
    assert cat_res.headers["ETag"] != etag1

    feat_res = api_client.get("/api/v1/projects/?featured=true")
    assert feat_res.status_code == 200
    assert feat_res.json()["count"] >= 1
    assert all(p["isFeatured"] for p in feat_res.json()["results"])

    search_res = api_client.get("/api/v1/projects/?status=in-progress&q=LearningHub")
    assert search_res.status_code == 200
    assert any(p["slug"] == "learninghub" for p in search_res.json()["results"])

    # ProjectDetailView caching + ETag 304 + 404 handling
    detail1 = api_client.get("/api/v1/projects/learninghub/")
    assert detail1.status_code == 200
    detail_etag = detail1.headers["ETag"]

    with django_assert_num_queries(0):
        detail_304 = api_client.get("/api/v1/projects/learninghub/", HTTP_IF_NONE_MATCH=detail_etag)
    assert detail_304.status_code == 304

    assert api_client.get("/api/v1/projects/non-existent-slug/").status_code == 404

    # Signal invalidation updates ETag on Project mutation
    proj = Project.objects.get(slug="learninghub")
    proj.tagline = f"{proj.tagline} (Updated)"
    proj.save()

    res_after = api_client.get("/api/v1/projects/")
    assert res_after.status_code == 200
    assert res_after.headers["ETag"] != etag1


@pytest.mark.django_db
def test_blog_rss_and_detail_caching_etag_304_and_fresh_comments(
    api_client,
    seeded_db,
    django_assert_num_queries,
):
    rss1 = api_client.get("/api/v1/blog/feed.xml")
    assert rss1.status_code == 200
    assert rss1["Content-Type"].startswith("application/rss+xml")
    rss_xml = rss1.content.decode("utf-8")
    assert '<rss version="2.0">' in rss_xml
    assert "https://pritam-resume.pages.dev/blog/" in rss_xml
    assert "pritam-portfolio.pages.dev" not in rss_xml
    rss_etag = rss1.headers["ETag"]
    assert "Cache-Control" in rss1.headers

    with django_assert_num_queries(0):
        rss_warm = api_client.get("/api/v1/blog/feed.xml")
    assert rss_warm.status_code == 200
    assert rss_warm.headers["ETag"] == rss_etag

    with django_assert_num_queries(0):
        rss_304 = api_client.get("/api/v1/blog/feed.xml", HTTP_IF_NONE_MATCH=rss_etag)
    assert rss_304.status_code == 304

    # BlogPostDetailView caches with ETag and invalidates when approved comment saves
    post = BlogPost.objects.filter(published=True).first()
    assert post is not None

    d1 = api_client.get(f"/api/v1/blog/posts/{post.slug}/")
    assert d1.status_code == 200
    d1_etag = d1.headers["ETag"]
    assert d1.json()["comments"] == []

    with django_assert_num_queries(0):
        d_304 = api_client.get(f"/api/v1/blog/posts/{post.slug}/", HTTP_IF_NONE_MATCH=d1_etag)
    assert d_304.status_code == 304

    # Approving comment triggers signal -> bumps "blog" version -> detail stays fresh
    PostComment.objects.create(
        post=post,
        author_name="Verifier",
        body="Real-time ETag invalidation works cleanly.",
        is_approved=True,
    )
    d2 = api_client.get(f"/api/v1/blog/posts/{post.slug}/")
    assert d2.status_code == 200
    assert len(d2.json()["comments"]) == 1
    assert d2.headers["ETag"] != d1_etag


@pytest.mark.asyncio
@pytest.mark.django_db(transaction=True)
async def test_arcade_leaderboard_websocket_snapshot_and_live_broadcast(api_client):
    allowed_headers = [(b"origin", b"http://testserver")]

    # Reject missing Origin header
    no_origin_comm = WebsocketCommunicator(application, "/ws/arcade/pi-rush/")
    no_origin_connected, _ = await no_origin_comm.connect()
    assert no_origin_connected is False
    await no_origin_comm.disconnect()

    # Reject disallowed Origin before accepting (OriginValidator)
    evil_comm = WebsocketCommunicator(
        application,
        "/ws/arcade/pi-rush/",
        headers=[(b"origin", b"https://evil.example")],
    )
    evil_connected, _ = await evil_comm.connect()
    assert evil_connected is False
    await evil_comm.disconnect()

    # Allow cross-origin frontend declared in CORS_ALLOWED_ORIGINS (not just ALLOWED_HOSTS)
    cors_comm = WebsocketCommunicator(
        application,
        "/ws/arcade/pi-rush/",
        headers=[(b"origin", b"http://localhost:3000")],
    )
    cors_connected, _ = await cors_comm.connect()
    assert cors_connected is True
    cors_snapshot = await cors_comm.receive_json_from(timeout=5)
    assert cors_snapshot["type"] == "leaderboard_snapshot"
    await cors_comm.disconnect()

    # Reject unknown game_id before accepting
    bad_comm = WebsocketCommunicator(
        application,
        "/ws/arcade/not-a-game/",
        headers=allowed_headers,
    )
    connected, _ = await bad_comm.connect()
    assert connected is False
    await bad_comm.disconnect()

    # Seed initial score before connecting
    await database_sync_to_async(GameScore.objects.create)(
        game_id=GameScore.GameId.PI_RUSH,
        player_alias="Alpha",
        score=500,
        rank_label="Pro",
    )

    comm = WebsocketCommunicator(
        application,
        "/ws/arcade/pi-rush/",
        headers=allowed_headers,
    )
    connected, _ = await comm.connect()
    assert connected is True

    # Receives initial top-5 snapshot on connect
    snapshot = await comm.receive_json_from(timeout=5)
    assert snapshot["type"] == "leaderboard_snapshot"
    assert snapshot["game_id"] == "pi-rush"
    assert len(snapshot["leaderboard"]) == 1
    assert snapshot["leaderboard"][0]["player_alias"] == "Alpha"
    assert snapshot["leaderboard"][0]["score"] == 500

    # Submitting a non-duplicate HTTP score triggers live WebSocket broadcast
    submit_res = await database_sync_to_async(api_client.post)(
        "/api/v1/games/scores/",
        data={
            "game_id": "pi-rush",
            "player_alias": "Beta",
            "score": 1400,
            "idempotency_key": "ws-live-001",
        },
        format="json",
    )
    assert submit_res.status_code == 201

    update = await comm.receive_json_from(timeout=5)
    assert update["type"] == "leaderboard_update"
    assert update["game_id"] == "pi-rush"
    assert [row["player_alias"] for row in update["leaderboard"]] == ["Beta", "Alpha"]
    assert update["leaderboard"][0]["score"] == 1400

    # Duplicate submission must NOT broadcast a second message
    dup_res = await database_sync_to_async(api_client.post)(
        "/api/v1/games/scores/",
        data={
            "game_id": "pi-rush",
            "player_alias": "Beta",
            "score": 1400,
            "idempotency_key": "ws-live-001",
        },
        format="json",
    )
    assert dup_res.status_code == 200
    assert await comm.receive_nothing(timeout=0.3) is True

    await comm.disconnect()


@pytest.mark.django_db
def test_arcade_score_submit_succeeds_if_channel_layer_unavailable(api_client):
    with patch("apps.arcade.views.get_channel_layer", side_effect=RuntimeError("Redis down")):
        res = api_client.post(
            "/api/v1/games/scores/",
            data={"game_id": "orbit", "player_alias": "Resilient", "score": 900},
            format="json",
        )
    assert res.status_code == 201
    assert res.json()["duplicate"] is False
    assert GameScore.objects.filter(game_id="orbit", player_alias="Resilient").exists()
