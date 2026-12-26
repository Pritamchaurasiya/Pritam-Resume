from __future__ import annotations

import datetime
from io import StringIO

import pytest
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.management import call_command
from django.test import override_settings

from apps.assistant.models import AssistantQueryLog
from apps.blog.models import BlogPost
from apps.core.cache import make_versioned_key
from apps.resume_profile.models import ProfileConfig, Project
from apps.resume_profile.pdf import render_resume_a4_pdf
from apps.resume_profile.services import compute_digest, get_portfolio_payload, get_resume_payload


@pytest.mark.django_db
def test_bootstrap_resume_skip_static_is_idempotent_and_warms_caches(django_assert_num_queries):
    out = StringIO()
    call_command("bootstrap_resume", skip_static=True, stdout=out)
    first_output = out.getvalue()

    assert "Bootstrap complete:" in first_output
    assert "static=skipped" in first_output
    assert ProfileConfig.objects.filter(is_active=True).count() == 1
    assert Project.objects.count() == 4

    resume_key = make_versioned_key("resume_profile", "resume_payload")
    portfolio_key = make_versioned_key("resume_profile", "portfolio_payload")
    cached_resume = cache.get(resume_key)
    cached_portfolio = cache.get(portfolio_key)
    assert isinstance(cached_resume, dict)
    assert cached_resume.get("seeded") is True
    assert isinstance(cached_portfolio, dict)
    assert "capabilities" in cached_portfolio

    digest = compute_digest(cached_resume)
    cached_pdf = cache.get(f"resume_pdf:{digest}")
    assert isinstance(cached_pdf, bytes)
    assert cached_pdf.startswith(b"%PDF-")

    # Calling warmed service functions must hit cache with zero DB queries
    with django_assert_num_queries(0):
        warm_resume = get_resume_payload()
        warm_portfolio = get_portfolio_payload()
        pdf_bytes, pdf_etag = render_resume_a4_pdf(warm_resume)
    assert warm_portfolio["identity"]["fullName"] == "Pritam Chaurasiya"
    assert pdf_etag == digest
    assert pdf_bytes.startswith(b"%PDF-")

    # Second run remains idempotent without duplicating records
    second_out = StringIO()
    call_command("bootstrap_resume", skip_static=True, stdout=second_out)
    assert "Bootstrap complete:" in second_out.getvalue()
    assert ProfileConfig.objects.filter(is_active=True).count() == 1
    assert Project.objects.count() == 4


@pytest.mark.django_db
def test_bootstrap_resume_collects_static_when_enabled(tmp_path):
    static_target = tmp_path / "staticfiles"
    out = StringIO()
    with override_settings(STATIC_ROOT=static_target):
        call_command("bootstrap_resume", stdout=out)

    assert "static=collected" in out.getvalue()
    assert (static_target / "backend-editorial.css").is_file()


@pytest.mark.django_db
def test_ops_dashboard_renders_blog_and_assistant_telemetry_for_staff(api_client, staff_user):
    # Anonymous and non-staff users are redirected to admin login
    anon_res = api_client.get("/ops/")
    assert anon_res.status_code == 302

    non_staff = get_user_model().objects.create_user(
        username="visitor_user",
        email="visitor@example.com",
        password="SafePassword!2026",
        is_staff=False,
    )
    api_client.force_login(non_staff)
    non_staff_res = api_client.get("/ops/")
    assert non_staff_res.status_code == 302

    # Seed published + draft posts to test aggregation and top-5 sorting
    base_date = datetime.date(2026, 12, 1)
    for idx in range(1, 7):
        BlogPost.objects.create(
            slug=f"post-{idx}",
            title=f"Engineering Post {idx}",
            description=f"Summary {idx}",
            body_mdx=f"Body {idx}",
            published=True,
            published_at=base_date + datetime.timedelta(days=idx),
            views_count=idx * 10,
            likes_count=idx,
        )
    BlogPost.objects.create(
        slug="unpublished-draft",
        title="Hidden Draft Post",
        description="Draft",
        body_mdx="Draft body",
        published=False,
        published_at=base_date,
        views_count=9999,
        likes_count=500,
    )

    AssistantQueryLog.objects.create(query_text="Who is Pritam?", detected_language="en", latency_ms=10.0)
    AssistantQueryLog.objects.create(query_text="Show resume", detected_language="en", latency_ms=20.0)
    AssistantQueryLog.objects.create(query_text="Pritam kaun hai?", detected_language="hi", latency_ms=30.0)

    api_client.force_login(staff_user)
    ops_res = api_client.get("/ops/")
    assert ops_res.status_code == 200

    # Verify new & existing context keys
    assert ops_res.context["cache_status"] is True
    assert "recent_inquiries" in ops_res.context
    assert "subscriber_counts" in ops_res.context
    assert "top_pi_rush" in ops_res.context
    assert "analytics" in ops_res.context
    assert "db_vendor" in ops_res.context

    blog_stats = ops_res.context["blog_stats"]
    assert blog_stats["total_posts"] == 6
    assert blog_stats["total_views"] == 210
    assert blog_stats["total_likes"] == 21
    assert len(blog_stats["top_posts"]) == 5
    assert [p["views_count"] for p in blog_stats["top_posts"]] == [60, 50, 40, 30, 20]

    assistant_stats = ops_res.context["assistant_stats"]
    assert assistant_stats == {
        "total_queries": 3,
        "en_count": 2,
        "hi_count": 1,
        "avg_latency_ms": 20.0,
    }

    html = ops_res.content.decode("utf-8")
    assert "Blog Engagement" in html
    assert "Assistant Guide Telemetry" in html
    assert "Engineering Post 6" in html
    assert "Hidden Draft Post" not in html
    assert "/dashboard/" in html
    assert "/api/v1/resume/pdf/?download=1" in html
    assert "/api/v1/resume/json-resume/" in html
    assert "/resume/live/" in html
    assert "/api/docs/" in html
    assert "/admin/" in html


@pytest.mark.django_db
def test_ops_dashboard_empty_metrics_and_cache_probe_failure(api_client, staff_user, monkeypatch):
    def _broken_cache_set(*_args, **_kwargs):
        raise RuntimeError("Cache backend unavailable")

    monkeypatch.setattr("apps.accounts.views.cache.set", _broken_cache_set)

    api_client.force_login(staff_user)
    res = api_client.get("/ops/")
    assert res.status_code == 200
    assert res.context["cache_status"] is False
    assert res.context["blog_stats"] == {
        "total_posts": 0,
        "total_views": 0,
        "total_likes": 0,
        "top_posts": [],
    }
    assert res.context["assistant_stats"] == {
        "total_queries": 0,
        "en_count": 0,
        "hi_count": 0,
        "avg_latency_ms": 0.0,
    }
    html = res.content.decode("utf-8")
    assert "Degraded" in html


@pytest.mark.django_db
def test_live_resume_renders_verification_qr_and_ats_preview(api_client, seeded_db):
    res = api_client.get("/resume/live/")
    assert res.status_code == 200

    html = res.content.decode("utf-8")
    assert "Verification &amp; Export" in html
    assert 'src="/api/v1/resume/qr/"' in html
    assert "<details" in html
    assert "<summary" in html
    assert "Plain-Text ATS CV Preview" in html
    assert 'href="/api/v1/resume/txt/"' in html
    assert "SUMMARY" in html
    assert "TECHNICAL SKILLS" in html
    assert "LearningHub" in html
    assert 'id="copy-cv-btn"' in html
    assert 'href="/api/v1/resume/pdf/?download=1"' in html
    assert 'href="/api/v1/resume/json-resume/"' in html
