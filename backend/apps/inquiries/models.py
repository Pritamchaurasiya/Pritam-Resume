"""Models for contact inquiries (idempotent + moderated) and newsletter subscriptions."""

from __future__ import annotations

import secrets
import uuid

from django.db import models


def _generate_token() -> str:
    return secrets.token_urlsafe(24)


class MailState(models.TextChoices):
    LEGACY = "legacy", "No delivery record"
    QUEUED = "queued", "Queued"
    SENDING = "sending", "Sending"
    ACCEPTED = "accepted", "Accepted by mail service"
    FAILED = "failed", "Delivery unconfirmed"
    BROWSER = "browser", "Waiting for browser confirmation"
    REPORTED = "reported", "Browser reported mail service acceptance"
    CONFIRMED = "confirmed", "Receipt verified in Gmail"


class OwnerAlert(models.IntegerChoices):
    QUEUED = 1, "Waiting to send"
    SENDING = 2, "Sending or awaiting confirmation"
    ACCEPTED = 3, "Accepted by WhatsApp"
    REJECTED = 4, "Rejected by WhatsApp"
    UNKNOWN = 5, "Delivery unconfirmed"


class ClientMessage(models.Model):
    # Null means alerts were off when this arrived. Never backfill old enquiries.
    owner_alert = models.PositiveSmallIntegerField(choices=OwnerAlert.choices, null=True, editable=False)
    mail_status = models.CharField(max_length=12, choices=MailState.choices, default=MailState.LEGACY)
    mail_attempted_at = models.DateTimeField(null=True, blank=True, editable=False)
    important = models.BooleanField(default=False)

    class Meta:
        abstract = True


class ContactInquiry(ClientMessage):
    class Status(models.TextChoices):
        NEW = "new", "New"
        REVIEWED = "reviewed", "Reviewed"
        REPLIED = "replied", "Replied"
        ARCHIVED = "archived", "Archived"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=120)
    email = models.EmailField()
    project_type = models.CharField(max_length=80, default="Web Application")
    timeline = models.CharField(max_length=60, default="Flexible")
    scope_size = models.PositiveSmallIntegerField(default=4)
    budget = models.CharField(max_length=60, blank=True)
    found_via = models.CharField(max_length=60, blank=True)
    message = models.TextField()
    idempotency_key = models.CharField(max_length=128, unique=True, null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW, db_index=True)
    ip_hash = models.CharField(max_length=64, blank=True)
    user_agent = models.CharField(max_length=255, blank=True)
    admin_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status", "-created_at"])]
        verbose_name_plural = "Contact Inquiries"

    def __str__(self) -> str:
        return f"{self.name} ({self.project_type}) [{self.status}]"


class NewsletterSubscriber(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending Confirmation"
        CONFIRMED = "confirmed", "Confirmed"
        UNSUBSCRIBED = "unsubscribed", "Unsubscribed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True)
    confirm_token = models.CharField(max_length=64, unique=True, default=_generate_token)
    unsubscribe_token = models.CharField(max_length=64, unique=True, default=_generate_token)
    source = models.CharField(max_length=60, default="portfolio-footer")
    created_at = models.DateTimeField(auto_now_add=True)
    confirmed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.email} [{self.status}]"


class WebsiteRequest(ClientMessage):
    class Stage(models.TextChoices):
        NEW = "new", "New"
        CONTACTED = "contacted", "Contacted"
        QUOTED = "quoted", "Quote sent"
        ACTIVE = "active", "In progress"
        COMPLETE = "complete", "Completed"
        CLOSED = "closed", "Closed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    status = models.CharField(max_length=16, choices=Stage.choices, default=Stage.NEW)
    name = models.CharField(max_length=100)
    email = models.EmailField()
    mobile = models.CharField(max_length=22)
    preferred_contact = models.CharField(max_length=15)
    business = models.CharField(max_length=120, blank=True)
    site_type = models.CharField(max_length=50)
    budget_inr = models.PositiveIntegerField(null=True, blank=True)
    deadline = models.DateField(null=True, blank=True)
    pages = models.CharField(max_length=100)
    features = models.JSONField(default=list, blank=True)
    requirements = models.TextField(max_length=2500)
    reference_url = models.URLField(max_length=500, blank=True)
    assets = models.CharField(max_length=80)
    consent = models.BooleanField()
    quote_inr = models.PositiveIntegerField(null=True, blank=True)
    follow_up = models.DateField(null=True, blank=True)
    private_notes = models.TextField(blank=True)
    submission_key = models.UUIDField(unique=True, editable=False)

    class Meta:
        db_table = "website_requests"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} · {self.site_type}"


class InboxInvite(models.Model):
    """Only the digest of a single-use owner invitation is kept server-side."""

    digest = models.CharField(primary_key=True, max_length=64)
    expires_at = models.DateTimeField()

    def __str__(self):
        return "Client inbox setup"
