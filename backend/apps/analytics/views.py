"""Telemetry and Web Vitals beacon ingestion + staff analytics summary."""

from __future__ import annotations

import math
from typing import Any

import ujson
from django.db.models import Count
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import serializers, status
from rest_framework.permissions import IsAdminUser
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.privacy import hash_visitor
from apps.core.renderers import PlainTextJSONParser, UJSONParser

from .models import TelemetryEvent, WebVitalMetric


def _parse_beacon_payload(request: Request) -> dict[str, Any]:
    """Support both JSON requests and text/plain navigator.sendBeacon bodies."""
    if isinstance(request.data, dict) and request.data:
        return dict(request.data)
    raw = request.body
    if raw:
        try:
            parsed = ujson.loads(raw.decode("utf-8"))
            if isinstance(parsed, dict):
                return parsed
        except Exception:
            pass
    return {}


def _detect_device_type(request: Request, viewport_width: int | None) -> str:
    if viewport_width is not None:
        if viewport_width < 640:
            return "mobile"
        if viewport_width < 1024:
            return "tablet"
        return "desktop"
    ua = str(request.META.get("HTTP_USER_AGENT", "")).lower()
    if "mobile" in ua or "android" in ua or "iphone" in ua:
        return "mobile"
    if "ipad" in ua or "tablet" in ua:
        return "tablet"
    return "desktop"


class TelemetryEventSerializer(serializers.Serializer):
    event_name = serializers.CharField(max_length=64)
    category = serializers.CharField(required=False, max_length=64, default="interaction")
    path = serializers.CharField(required=False, max_length=200, default="/")
    label = serializers.CharField(required=False, allow_blank=True, max_length=160, default="")
    value = serializers.FloatField(required=False, allow_null=True)
    viewport_width = serializers.IntegerField(required=False, allow_null=True, min_value=100, max_value=10000)


class WebVitalSerializer(serializers.Serializer):
    metric_name = serializers.ChoiceField(choices=WebVitalMetric.MetricName.choices)
    value = serializers.FloatField(min_value=0.0, max_value=120000.0)
    rating = serializers.ChoiceField(choices=WebVitalMetric.Rating.choices, default=WebVitalMetric.Rating.GOOD)
    path = serializers.CharField(required=False, max_length=200, default="/")


class TelemetryEventIngestView(APIView):
    """Ingest privacy-safe interaction events without storing raw IPs."""

    throttle_scope = "analytics"
    parser_classes = [UJSONParser, PlainTextJSONParser]
    serializer_class = TelemetryEventSerializer

    @extend_schema(
        request=TelemetryEventSerializer,
        responses={202: OpenApiTypes.OBJECT},
        summary="Ingest privacy-safe interaction event",
    )
    def post(self, request: Request) -> Response:
        payload = _parse_beacon_payload(request)
        serializer = TelemetryEventSerializer(data=payload)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        TelemetryEvent.objects.create(
            event_name=data["event_name"],
            category=data.get("category", "interaction"),
            path=data.get("path", "/")[:200],
            label=data.get("label", "")[:160],
            value=data.get("value"),
            device_type=_detect_device_type(request, data.get("viewport_width")),
            session_hash=hash_visitor(request, rotate_daily=True),
        )
        return Response({"accepted": True}, status=status.HTTP_202_ACCEPTED)


class WebVitalIngestView(APIView):
    """Ingest Core Web Vitals (LCP, CLS, INP, FCP, TTFB) beacons."""

    throttle_scope = "analytics"
    parser_classes = [UJSONParser, PlainTextJSONParser]
    serializer_class = WebVitalSerializer

    @extend_schema(
        request=WebVitalSerializer,
        responses={202: OpenApiTypes.OBJECT},
        summary="Ingest Core Web Vitals measurement",
    )
    def post(self, request: Request) -> Response:
        payload = _parse_beacon_payload(request)
        serializer = WebVitalSerializer(data=payload)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        WebVitalMetric.objects.create(
            metric_name=data["metric_name"],
            value=data["value"],
            rating=data["rating"],
            path=data.get("path", "/")[:200],
        )
        return Response({"accepted": True}, status=status.HTTP_202_ACCEPTED)


def build_analytics_summary() -> dict[str, Any]:
    """Compute aggregated event counts and P75 Core Web Vitals cleanly."""
    total_events = TelemetryEvent.objects.count()
    top_events = list(
        TelemetryEvent.objects.values("event_name")
        .annotate(total=Count("id"))
        .order_by("-total")[:8]
    )
    top_paths = list(
        TelemetryEvent.objects.values("path")
        .annotate(total=Count("id"))
        .order_by("-total")[:8]
    )

    vitals_p75: dict[str, dict[str, Any]] = {}
    for metric_key, _ in WebVitalMetric.MetricName.choices:
        vals = list(
            WebVitalMetric.objects.filter(metric_name=metric_key)
            .order_by("value")
            .values_list("value", flat=True)[:500]
        )
        if vals:
            idx = max(0, min(len(vals) - 1, math.ceil(0.75 * len(vals)) - 1))
            vitals_p75[metric_key] = {"samples": len(vals), "p75": round(vals[idx], 3)}

    return {
        "total_events": total_events,
        "top_events": top_events,
        "top_paths": top_paths,
        "web_vitals_p75": vitals_p75,
    }


class AnalyticsSummaryView(APIView):
    """Staff-only aggregated telemetry and Core Web Vitals summary."""

    permission_classes = [IsAdminUser]

    @extend_schema(responses={200: OpenApiTypes.OBJECT}, summary="Get aggregated analytics & P75 Web Vitals (staff only)")
    def get(self, request: Request) -> Response:
        return Response(build_analytics_summary())
