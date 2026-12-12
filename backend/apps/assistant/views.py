"""API view for grounded bilingual AI Portfolio Guide."""

from __future__ import annotations

import time

from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from .engine import answer_with_optional_gemini
from .models import AssistantQueryLog


class AssistantAskSerializer(serializers.Serializer):
    query = serializers.CharField(allow_blank=True, max_length=500, default="")
    preferred_lang = serializers.ChoiceField(choices=["en", "hi"], default="en")


class AssistantAskView(APIView):
    """Answer English & Hinglish portfolio questions grounded strictly in DB records."""

    throttle_scope = "assistant"
    serializer_class = AssistantAskSerializer

    @extend_schema(
        request=AssistantAskSerializer,
        responses={200: OpenApiTypes.OBJECT},
        summary="Ask the grounded Portfolio Guide",
    )
    def post(self, request: Request) -> Response:
        serializer = AssistantAskSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        query = serializer.validated_data["query"]
        preferred_lang = serializer.validated_data["preferred_lang"]

        started = time.perf_counter()
        reply = answer_with_optional_gemini(query, preferred_lang=preferred_lang)
        latency_ms = round((time.perf_counter() - started) * 1000.0, 2)

        if query.strip():
            AssistantQueryLog.objects.create(
                query_text=query.strip()[:500],
                detected_language=reply["detected_lang"],
                source=reply["source"],
                latency_ms=latency_ms,
            )

        return Response({**reply, "latency_ms": latency_ms})
