"""Models for contact inquiries (idempotent + moderated) and newsletter subscriptions."""

from __future__ import annotations

import secrets
import uuid

from django.db import models


def _generate_token() -> str:
    return secrets.token_urlsafe(24)


class ContactInquiry(models.Model):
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
