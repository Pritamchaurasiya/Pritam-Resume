from __future__ import annotations

import pytest
from django.core import mail
from django.test import override_settings

from apps.blog.models import BlogPost, PostComment
from apps.inquiries.models import ContactInquiry, NewsletterSubscriber


@pytest.mark.django_db
def test_contact_inquiry_idempotency_honeypot_and_staff_access(api_client, staff_user):
    payload = {
        "name": "Aarav Sharma",
        "email": "aarav@example.com",
        "project_type": "Backend / API",
        "timeline": "2–4 weeks",
        "scope_size": 5,
        "message": "Would love to collaborate on a Django + Next.js project.",
        "idempotency_key": "inq-key-001",
        "website": "",
    }

    res1 = api_client.post("/api/v1/contact/inquiries/", data=payload, format="json")
    assert res1.status_code == 201
    assert res1.json()["duplicate"] is False
    assert ContactInquiry.objects.count() == 1
    assert len(mail.outbox) == 1

    # Duplicate idempotency key returns 200 without creating second row
    res2 = api_client.post("/api/v1/contact/inquiries/", data=payload, format="json")
    assert res2.status_code == 200
    assert res2.json()["duplicate"] is True
    assert ContactInquiry.objects.count() == 1

    # Honeypot bot payload returns 202 without persisting spam
    bot_res = api_client.post(
        "/api/v1/contact/inquiries/",
        data={**payload, "idempotency_key": "bot-001", "website": "https://spam.example"},
        format="json",
    )
    assert bot_res.status_code == 202
    assert ContactInquiry.objects.count() == 1

    # Unauthenticated GET is denied; staff GET succeeds
    assert api_client.get("/api/v1/contact/inquiries/").status_code in {401, 403}
    api_client.force_authenticate(user=staff_user)
    staff_get = api_client.get("/api/v1/contact/inquiries/")
    assert staff_get.status_code == 200
    assert staff_get.json()["count"] == 1


@pytest.mark.django_db
@override_settings(
    REST_FRAMEWORK={
        "DEFAULT_RENDERER_CLASSES": ("apps.core.renderers.UJSONRenderer",),
        "DEFAULT_PARSER_CLASSES": ("apps.core.renderers.UJSONParser",),
        "DEFAULT_THROTTLE_CLASSES": ("apps.core.throttles.DynamicScopedRateThrottle",),
        "DEFAULT_THROTTLE_RATES": {"contact": "2/min", "anon": "100/min"},
    }
)
def test_contact_rate_limiting(api_client):
    body = {"name": "Rate User", "email": "rate@example.com", "message": "Testing rate limiting works properly."}
    assert api_client.post("/api/v1/contact/inquiries/", data=body, format="json").status_code == 201
    assert api_client.post("/api/v1/contact/inquiries/", data=body, format="json").status_code == 201
    third = api_client.post("/api/v1/contact/inquiries/", data=body, format="json")
    assert third.status_code == 429


@pytest.mark.django_db
def test_newsletter_double_opt_in_and_unsubscribe(api_client):
    sub_res = api_client.post(
        "/api/v1/newsletter/subscribe/",
        data={"email": "Reader@Example.com", "source": "footer"},
        format="json",
    )
    assert sub_res.status_code == 201
    sub = NewsletterSubscriber.objects.get(email="reader@example.com")
    assert sub.status == NewsletterSubscriber.Status.PENDING

    confirm_res = api_client.get(f"/api/v1/newsletter/confirm/{sub.confirm_token}/")
    assert confirm_res.status_code == 200
    sub.refresh_from_db()
    assert sub.status == NewsletterSubscriber.Status.CONFIRMED

    unsub_res = api_client.post(f"/api/v1/newsletter/unsubscribe/{sub.unsubscribe_token}/")
    assert unsub_res.status_code == 200
    sub.refresh_from_db()
    assert sub.status == NewsletterSubscriber.Status.UNSUBSCRIBED


@pytest.mark.django_db
def test_blog_sync_search_views_reactions_comments_and_rss(api_client, seeded_db):
    assert BlogPost.objects.count() >= 2
    list_res = api_client.get("/api/v1/blog/posts/?q=LearningHub")
    assert list_res.status_code == 200
    assert list_res.json()["count"] >= 1
    slug = list_res.json()["results"][0]["slug"]

    # View counter deduplicates per visitor
    v1 = api_client.post(f"/api/v1/blog/posts/{slug}/view/")
    v2 = api_client.post(f"/api/v1/blog/posts/{slug}/view/")
    assert v1.status_code == 200 and v2.status_code == 200
    assert v1.json()["views_count"] == 1
    assert v2.json()["views_count"] == 1

    # Reaction toggle on -> off
    r1 = api_client.post(f"/api/v1/blog/posts/{slug}/react/", data={"reaction_type": "like"}, format="json")
    assert r1.json()["active"] is True and r1.json()["likes_count"] == 1
    r2 = api_client.post(f"/api/v1/blog/posts/{slug}/react/", data={"reaction_type": "like"}, format="json")
    assert r2.json()["active"] is False and r2.json()["likes_count"] == 0

    # Comment stays hidden until approved
    c_res = api_client.post(
        f"/api/v1/blog/posts/{slug}/comments/",
        data={"author_name": "Dev", "body": "<script>alert(1)</script>Great architecture breakdown!"},
        format="json",
    )
    assert c_res.status_code == 201
    comment = PostComment.objects.get(id=c_res.json()["id"])
    assert "<script>" not in comment.body
    detail_before = api_client.get(f"/api/v1/blog/posts/{slug}/")
    assert detail_before.json()["comments"] == []

    comment.is_approved = True
    comment.save()
    detail_after = api_client.get(f"/api/v1/blog/posts/{slug}/")
    assert len(detail_after.json()["comments"]) == 1

    rss = api_client.get("/api/v1/blog/feed.xml")
    assert rss.status_code == 200
    assert "<rss version=\"2.0\">" in rss.content.decode("utf-8")
