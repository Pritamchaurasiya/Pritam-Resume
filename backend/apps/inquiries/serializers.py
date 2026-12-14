"""Serializers with strict validation and honeypot spam protection."""

from __future__ import annotations

from rest_framework import serializers

from .models import ContactInquiry


class ContactInquiryCreateSerializer(serializers.ModelSerializer):
    mail_transport = serializers.ChoiceField(choices=["browser"], required=False, write_only=True)
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)
    idempotency_key = serializers.CharField(required=False, allow_blank=True, max_length=128)
    scope_size = serializers.IntegerField(required=False, min_value=1, max_value=24, default=4)

    class Meta:
        model = ContactInquiry
        fields = [
            "name",
            "email",
            "project_type",
            "timeline",
            "scope_size",
            "budget",
            "found_via",
            "message",
            "idempotency_key",
            "website",
            "mail_transport",
        ]

    def validate_name(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Please enter your name (at least 2 characters).")
        return cleaned

    def validate_message(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise serializers.ValidationError("Please write a short message (at least 10 characters).")
        if len(cleaned) > 4000:
            raise serializers.ValidationError("Message cannot exceed 4000 characters.")
        return cleaned

    def validate_idempotency_key(self, value: str) -> str | None:
        cleaned = value.strip()
        return cleaned or None


class ContactInquiryOutputSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactInquiry
        fields = [
            "id",
            "name",
            "email",
            "project_type",
            "timeline",
            "scope_size",
            "budget",
            "found_via",
            "message",
            "status",
            "created_at",
        ]


class NewsletterSubscribeSerializer(serializers.Serializer):
    email = serializers.EmailField()
    source = serializers.CharField(required=False, allow_blank=True, max_length=60, default="portfolio")
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)

    def validate_email(self, value: str) -> str:
        return value.strip().lower()
