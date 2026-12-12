from __future__ import annotations

from django.contrib import admin
from django.contrib.admin.views.decorators import staff_member_required
from django.db import connection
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
            "db_vendor": connection.vendor,
            "journal_mode": journal_mode,
        },
    )
