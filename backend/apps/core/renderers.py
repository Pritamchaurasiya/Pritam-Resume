"""High-speed C-backed JSON rendering and parsing via ujson."""

from __future__ import annotations

import datetime
import decimal
import uuid
from typing import Any

import ujson
from django.utils.encoding import force_str
from django.utils.functional import Promise
from rest_framework.exceptions import ParseError
from rest_framework.parsers import BaseParser
from rest_framework.renderers import BaseRenderer


def _ujson_default(value: Any) -> Any:
    if isinstance(value, Promise):
        return force_str(value)
    if isinstance(value, uuid.UUID):
        return str(value)
    if isinstance(value, (datetime.datetime, datetime.date, datetime.time)):
        return value.isoformat()
    if isinstance(value, decimal.Decimal):
        return float(value)
    if isinstance(value, (set, frozenset)):
        return list(value)
    if isinstance(value, bytes):
        return value.decode("utf-8", errors="replace")
    return str(value)


class UJSONRenderer(BaseRenderer):
    """DRF renderer backed by ujson for lower serialization latency."""

    media_type = "application/json"
    format = "json"
    charset = None

    def render(self, data: Any, accepted_media_type: str | None = None, renderer_context: dict[str, Any] | None = None) -> bytes:
        if data is None:
            return b""
        return ujson.dumps(
            data,
            ensure_ascii=False,
            escape_forward_slashes=False,
            default=_ujson_default,
        ).encode("utf-8")


class UJSONParser(BaseParser):
    """DRF parser backed by ujson."""

    media_type = "application/json"

    def parse(self, stream: Any, media_type: str | None = None, parser_context: dict[str, Any] | None = None) -> Any:
        raw = stream.read()
        if not raw:
            return {}
        try:
            text = raw.decode("utf-8") if isinstance(raw, (bytes, bytearray)) else raw
            return ujson.loads(text)
        except Exception as exc:
            raise ParseError(f"JSON parse error: {exc}") from exc


class PlainTextJSONParser(UJSONParser):
    """Allow browser navigator.sendBeacon text/plain JSON payloads."""

    media_type = "text/plain"
