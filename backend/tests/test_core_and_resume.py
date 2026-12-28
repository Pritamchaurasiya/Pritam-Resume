from __future__ import annotations

import pytest
from django.core.management import call_command

from apps.resume_profile.models import ProfileConfig, Project, Testimonial


@pytest.mark.django_db
def test_healthz_and_readyz(api_client, monkeypatch):
    monkeypatch.setenv("RENDER_GIT_COMMIT", "abc1234deadbeef")
    health = api_client.get("/healthz/")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"
    assert health.json()["commit"] == "abc1234deadbeef"
    assert "Server-Timing" in health.headers
    assert health.headers["X-Content-Type-Options"] == "nosniff"
    assert api_client.head("/healthz/").status_code == 200

    ready = api_client.get("/readyz/")
    assert ready.status_code == 200
    data = ready.json()
    assert data["status"] == "ready"
    assert data["database"]["ok"] is True
    assert data["cache"]["ok"] is True


@pytest.mark.django_db
def test_seed_portfolio_is_idempotent_and_truth_compliant(seeded_db):
    call_command("seed_portfolio")  # Running twice must not duplicate
    assert ProfileConfig.objects.filter(is_active=True).count() == 1
    profile = ProfileConfig.objects.get(is_active=True)
    assert profile.location_confirmed is True
    assert profile.education_confirmed is True
    assert profile.experience_items.filter(entry_type="employment").count() == 1
    assert Testimonial.objects.filter(visible=True).count() == 0
    assert Project.objects.count() == 4


@pytest.mark.django_db
def test_resume_and_portfolio_etag_and_query_budget(api_client, seeded_db, django_assert_num_queries):
    # Cold query budget stays tight via prefetch_related (no N+1)
    with django_assert_num_queries(16, exact=False):
        res1 = api_client.get("/api/v1/resume/")
    assert res1.status_code == 200
    assert res1.json()["identity"]["fullName"] == "Pritam Chaurasiya"
    assert res1.json()["identity"]["location"]["confirmed"] is True
    etag = res1.headers["ETag"]

    # Warm ETag conditional GET returns 304 with zero DB queries
    with django_assert_num_queries(0):
        res2 = api_client.get("/api/v1/resume/", HTTP_IF_NONE_MATCH=etag)
    assert res2.status_code == 304

    port_res = api_client.get("/api/v1/portfolio/")
    assert port_res.status_code == 200
    assert port_res.json()["testimonials"] == []
    assert len(port_res.json()["capabilities"]) == 3


@pytest.mark.django_db
def test_resume_pdf_txt_and_json_resume_exports(api_client, seeded_db):
    pdf_res = api_client.get("/api/v1/resume/pdf/?download=1")
    assert pdf_res.status_code == 200
    assert pdf_res["Content-Type"] == "application/pdf"
    assert 'attachment; filename="Pritam-Chaurasiya-Resume.pdf"' in pdf_res["Content-Disposition"]
    assert pdf_res.content.startswith(b"%PDF-")
    assert len(pdf_res.content) > 1500

    # ETag hit returns 304
    pdf_etag = pdf_res["ETag"]
    pdf_304 = api_client.get("/api/v1/resume/pdf/", HTTP_IF_NONE_MATCH=pdf_etag)
    assert pdf_304.status_code == 304

    txt_res = api_client.get("/api/v1/resume/txt/")
    assert txt_res.status_code == 200
    assert "Pritam Chaurasiya" in txt_res.content.decode("utf-8")
    assert "LearningHub" in txt_res.content.decode("utf-8")

    json_res = api_client.get("/api/v1/resume/json-resume/")
    assert json_res.status_code == 200
    body = json_res.json()
    assert body["basics"]["name"] == "Pritam Chaurasiya"
    assert len(body["projects"]) == 4


@pytest.mark.django_db
def test_projects_filtering_and_live_resume_html(api_client, seeded_db):
    filtered = api_client.get("/api/v1/projects/?category=open-source")
    assert filtered.status_code == 200
    assert filtered.json()["count"] == 2

    detail = api_client.get("/api/v1/projects/learninghub/")
    assert detail.status_code == 200
    assert detail.json()["isFeatured"] is True

    missing = api_client.get("/api/v1/projects/does-not-exist/")
    assert missing.status_code == 404

    html_res = api_client.get("/resume/live/")
    assert html_res.status_code == 200
    html = html_res.content.decode("utf-8")
    assert "Pritam Chaurasiya" in html
    assert "/api/v1/resume/pdf/?download=1" in html
    assert "viewport" in html


@pytest.mark.django_db
def test_public_profile_consistent_across_resume_and_guide(api_client, seeded_db):
    role = "Forward Deployment Engineer"
    export = api_client.get("/api/v1/resume/json-resume/").json()
    assert export["basics"]["label"] == role
    # The English guide answers with the job title; the Hindi one uses the headline role.
    for language, expected in (("en", "Full Stack Developer"), ("hi", role)):
        reply = api_client.post(
            "/api/v1/assistant/ask/",
            {"query": "Pritam", "preferred_lang": language},
            format="json",
        ).json()
        assert expected in reply["text"]
        contact = api_client.post(
            "/api/v1/assistant/ask/",
            {"query": "WhatsApp", "preferred_lang": language},
            format="json",
        ).json()
        href = "/request/?via=whatsapp" + ("&lang=hi" if language == "hi" else "")
        assert href in {link["href"] for link in contact["links"]}
