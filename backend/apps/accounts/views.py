from __future__ import annotations

from typing import Any

from django.contrib import admin
from django.contrib.admin.views.decorators import staff_member_required
from django.core.cache import cache
from django.db import connection
from django.db.models import Avg, Count, Q, Sum
from django.db.models.functions import Coalesce
from django.http import HttpRequest, HttpResponse
from django.shortcuts import render
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.analytics.views import build_analytics_summary
from apps.arcade.models import GameScore
from apps.assistant.models import AssistantQueryLog
from apps.blog.models import BlogPost
from apps.inquiries.models import ContactInquiry, NewsletterSubscriber

admin.site.site_header = "Pritam Resume · Backend Control Center"
admin.site.site_title = "Pritam Resume Admin"
admin.site.index_title = "Portfolio, Resume & API Operations"


class MeOutputSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()
    email = serializers.EmailField(allow_blank=True)
    is_staff = serializers.BooleanField()
    is_superuser = serializers.BooleanField()


class MeView(APIView):
    """Return authenticated staff/user profile."""

    permission_classes = [IsAuthenticated]
    serializer_class = MeOutputSerializer

    @extend_schema(summary="Get authenticated user details", responses={200: MeOutputSerializer})
    def get(self, request: Request) -> Response:
        user = request.user
        return Response(
            {
                "id": user.pk,
                "username": user.get_username(),
                "email": user.email,
                "is_staff": user.is_staff,
                "is_superuser": user.is_superuser,
            }
        )


def _build_blog_stats() -> dict[str, Any]:
    """Aggregate published blog engagement metrics and top posts by views."""
    published_posts = BlogPost.objects.filter(published=True)
    agg = published_posts.aggregate(
        total_posts=Count("id"),
        total_views=Coalesce(Sum("views_count"), 0),
        total_likes=Coalesce(Sum("likes_count"), 0),
    )
    top_posts = list(
        published_posts.order_by("-views_count", "-likes_count", "-published_at").values(
            "slug",
            "title",
            "views_count",
            "likes_count",
        )[:5]
    )
    return {
        "total_posts": int(agg["total_posts"] or 0),
        "total_views": int(agg["total_views"] or 0),
        "total_likes": int(agg["total_likes"] or 0),
        "top_posts": top_posts,
    }


def _build_assistant_stats() -> dict[str, Any]:
    """Aggregate bilingual assistant query volume, language split, and average latency."""
    agg = AssistantQueryLog.objects.aggregate(
        total_queries=Count("id"),
        en_count=Count("id", filter=Q(detected_language="en")),
        hi_count=Count("id", filter=Q(detected_language="hi")),
        avg_latency_ms=Avg("latency_ms"),
    )
    return {
        "total_queries": int(agg["total_queries"] or 0),
        "en_count": int(agg["en_count"] or 0),
        "hi_count": int(agg["hi_count"] or 0),
        "avg_latency_ms": round(float(agg["avg_latency_ms"] or 0.0), 2),
    }


def _probe_cache_status() -> bool:
    """Perform a live round-trip probe against the active Django cache backend."""
    try:
        probe_key = "ops:cache_probe"
        cache.set(probe_key, "1", timeout=5)
        return cache.get(probe_key) == "1"
    except Exception:
        return False


@staff_member_required
def ops_dashboard_view(request: HttpRequest) -> HttpResponse:
    """Responsive mobile-friendly staff operations & observability view."""
    recent_inquiries = ContactInquiry.objects.all()[:8]
    subscriber_counts = {
        "total": NewsletterSubscriber.objects.count(),
        "confirmed": NewsletterSubscriber.objects.filter(status=NewsletterSubscriber.Status.CONFIRMED).count(),
    }
    top_pi_rush = GameScore.objects.filter(game_id=GameScore.GameId.PI_RUSH).order_by("-score")[:5]
    analytics = build_analytics_summary()
    blog_stats = _build_blog_stats()
    assistant_stats = _build_assistant_stats()
    cache_status = _probe_cache_status()

    journal_mode = None
    if connection.vendor == "sqlite":
        with connection.cursor() as cursor:
            cursor.execute("PRAGMA journal_mode;")
            row = cursor.fetchone()
            journal_mode = row[0] if row else None

    return render(
        request,
        "ops/dashboard.html",
        {
            "page_title": "Backend Ops Dashboard",
            "recent_inquiries": recent_inquiries,
            "subscriber_counts": subscriber_counts,
            "top_pi_rush": top_pi_rush,
            "analytics": analytics,
            "blog_stats": blog_stats,
            "assistant_stats": assistant_stats,
            "cache_status": cache_status,
            "db_vendor": connection.vendor,
            "journal_mode": journal_mode,
        },
    )
