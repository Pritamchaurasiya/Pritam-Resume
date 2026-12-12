"""API views for idempotent contact inquiries and newsletter double opt-in."""

from __future__ import annotations

from django.db import IntegrityError
from django.utils import timezone
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.permissions import IsAdminUser
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.privacy import hash_visitor

from .models import ContactInquiry, NewsletterSubscriber
from .serializers import (
    ContactInquiryCreateSerializer,
    ContactInquiryOutputSerializer,
    NewsletterSubscribeSerializer,
)
from .tasks import send_inquiry_notification_task, send_newsletter_confirmation_task


class ContactInquiryView(APIView):
    """Create contact inquiry (public, throttled, idempotent) or list (staff only)."""

    throttle_scope = "contact"

    def get_permissions(self):
        if self.request.method == "GET":
            return [IsAdminUser()]
        return []

    @extend_schema(summary="List contact inquiries (staff only)", responses={200: OpenApiTypes.OBJECT})
    def get(self, request: Request) -> Response:
        qs = ContactInquiry.objects.all()[:100]
        serializer = ContactInquiryOutputSerializer(qs, many=True)
        return Response({"count": len(serializer.data), "results": serializer.data})

    @extend_schema(
        request=ContactInquiryCreateSerializer,
        responses={200: OpenApiTypes.OBJECT, 201: OpenApiTypes.OBJECT, 202: OpenApiTypes.OBJECT},
        summary="Submit a contact inquiry",
    )
    def post(self, request: Request) -> Response:
        serializer = ContactInquiryCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)

        # Silent honeypot drop for automated bots
        if (data.pop("website", "") or "").strip():
            return Response(
                {"status": "accepted", "message": "Thank you! Your inquiry has been received."},
                status=status.HTTP_202_ACCEPTED,
            )

        idempotency_key = data.get("idempotency_key") or request.META.get("HTTP_X_IDEMPOTENCY_KEY") or None
        if idempotency_key:
            data["idempotency_key"] = str(idempotency_key)[:128]
            existing = ContactInquiry.objects.filter(idempotency_key=data["idempotency_key"]).first()
            if existing is not None:
                return Response(
                    {
                        "duplicate": True,
                        "message": "Your inquiry was already saved.",
                        "inquiry": ContactInquiryOutputSerializer(existing).data,
                    },
                    status=status.HTTP_200_OK,
                )

        data["ip_hash"] = hash_visitor(request, rotate_daily=True)
        data["user_agent"] = str(request.META.get("HTTP_USER_AGENT", ""))[:255]

        try:
            inquiry = ContactInquiry.objects.create(**data)
        except IntegrityError:
            existing = ContactInquiry.objects.filter(idempotency_key=data.get("idempotency_key")).first()
            if existing is not None:
                return Response(
                    {
                        "duplicate": True,
                        "message": "Your inquiry was already saved.",
                        "inquiry": ContactInquiryOutputSerializer(existing).data,
                    },
                    status=status.HTTP_200_OK,
                )
            raise

        send_inquiry_notification_task.delay(str(inquiry.id))
        return Response(
            {
                "duplicate": False,
                "message": "Inquiry saved successfully. Pritam will review your note shortly.",
                "inquiry": ContactInquiryOutputSerializer(inquiry).data,
            },
            status=status.HTTP_201_CREATED,
        )


class NewsletterSubscribeView(APIView):
    """Subscribe email for engineering blog & LearningHub updates."""

    throttle_scope = "newsletter"
    serializer_class = NewsletterSubscribeSerializer

    @extend_schema(
        request=NewsletterSubscribeSerializer,
        responses={200: OpenApiTypes.OBJECT, 201: OpenApiTypes.OBJECT, 202: OpenApiTypes.OBJECT},
        summary="Request newsletter updates",
    )
    def post(self, request: Request) -> Response:
        serializer = NewsletterSubscribeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if (data.get("website") or "").strip():
            return Response({"status": "pending", "message": "Check your inbox to confirm updates."}, status=status.HTTP_202_ACCEPTED)

        email = data["email"]
        sub, created = NewsletterSubscriber.objects.get_or_create(
            email=email,
            defaults={"source": data.get("source") or "portfolio"},
        )
        if not created and sub.status == NewsletterSubscriber.Status.UNSUBSCRIBED:
            sub.status = NewsletterSubscriber.Status.PENDING
            sub.save(update_fields=["status"])

        if sub.status == NewsletterSubscriber.Status.PENDING:
            send_newsletter_confirmation_task.delay(str(sub.id))

        return Response(
            {
                "status": sub.status,
                "message": (
                    "You are already confirmed for project updates."
                    if sub.status == NewsletterSubscriber.Status.CONFIRMED
                    else "Subscription recorded! Check your inbox or confirm via token."
                ),
            },
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class NewsletterConfirmView(APIView):
    """Confirm newsletter subscription using token."""

    throttle_scope = "anon"

    @extend_schema(summary="Confirm newsletter subscription", responses={200: OpenApiTypes.OBJECT})
    def get(self, request: Request, token: str) -> Response:
        sub = NewsletterSubscriber.objects.filter(confirm_token=token).first()
        if sub is None:
            return Response({"detail": "Invalid confirmation token."}, status=status.HTTP_404_NOT_FOUND)
        if sub.status != NewsletterSubscriber.Status.CONFIRMED:
            sub.status = NewsletterSubscriber.Status.CONFIRMED
            sub.confirmed_at = timezone.now()
            sub.save(update_fields=["status", "confirmed_at"])
        return Response({"status": sub.status, "message": "Subscription confirmed."})


class NewsletterUnsubscribeView(APIView):
    """Unsubscribe from updates using token."""

    throttle_scope = "anon"

    @extend_schema(request=None, summary="Unsubscribe from newsletter", responses={200: OpenApiTypes.OBJECT})
    def post(self, request: Request, token: str) -> Response:
        sub = NewsletterSubscriber.objects.filter(unsubscribe_token=token).first()
        if sub is None:
            return Response({"detail": "Invalid unsubscribe token."}, status=status.HTTP_404_NOT_FOUND)
        sub.status = NewsletterSubscriber.Status.UNSUBSCRIBED
        sub.save(update_fields=["status"])
        return Response({"status": sub.status, "message": "You have been unsubscribed."})
