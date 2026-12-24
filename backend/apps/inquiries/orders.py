"""Public intake. Never return client details or internal workflow fields."""
import re

from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import MailState, WebsiteRequest
from .notifications import delivery_receipt, notify_owner
from .owner_alerts import initial_state, schedule_alert


class Brief(serializers.ModelSerializer):
    submission_key = serializers.UUIDField()
    consent = serializers.BooleanField(required=True)
    preferred_contact = serializers.ChoiceField(choices=["Email", "Phone", "WhatsApp"])
    features = serializers.ListField(child=serializers.CharField(max_length=60), max_length=16)
    budget_inr = serializers.IntegerField(min_value=1, max_value=999999999, allow_null=True)
    requirements = serializers.CharField(min_length=20, max_length=2500)
    name = serializers.CharField(min_length=2, max_length=100)
    mail_transport = serializers.ChoiceField(choices=["browser"], required=False, write_only=True)
    trap = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = WebsiteRequest
        fields = ("submission_key", "name", "mobile", "email", "preferred_contact", "business",
                  "site_type", "pages", "budget_inr", "deadline", "features", "requirements",
                  "reference_url", "assets", "consent", "trap", "mail_transport")

    def validate_mobile(self, value):
        number = re.sub(r"[ ()-]", "", value)
        if not re.fullmatch(r"(?:[6-9][0-9]{9}|\+[1-9][0-9]{7,14})", number):
            raise serializers.ValidationError("Enter a 10-digit Indian mobile or include the country code.")
        return number if number.startswith("+") else "+91" + number

    def validate_deadline(self, value):
        if value and value < timezone.localdate():
            raise serializers.ValidationError("Choose today or a future date.")
        return value

    def validate_reference_url(self, value):
        if value and not value.lower().startswith(("https://", "http://")):
            raise serializers.ValidationError("Use http or https.")
        return value

    def validate(self, attrs):
        if attrs.pop("trap", "") or not attrs.get("consent"):
            raise serializers.ValidationError("Please confirm permission to contact you.")
        return attrs


class WebsiteRequestView(APIView):
    throttle_scope = "contact"
    authentication_classes = []
    permission_classes = []

    @extend_schema(request=Brief, responses={201: dict, 200: dict, 409: dict})
    def post(self, request):
        serializer = Brief(data=request.data)
        serializer.is_valid(raise_exception=True)
        fields = dict(serializer.validated_data)
        key = fields.pop("submission_key")
        browser = fields.pop("mail_transport", None) == "browser"
        order, created = WebsiteRequest.objects.get_or_create(
            submission_key=key,
            defaults={**fields, "mail_status": MailState.QUEUED, "owner_alert": initial_state()},
        )
        if not created and any(getattr(order, name) != value for name, value in fields.items()):
            return Response({"detail": "Request reference already used."}, status=409)
        if created:
            schedule_alert(order)
            notify_owner(order, browser=browser)
        receipt = delivery_receipt(order) if created else {}
        return Response({"reference": str(order.pk), **receipt}, status=201 if created else 200,
                        headers={"Cache-Control": "no-store"})
