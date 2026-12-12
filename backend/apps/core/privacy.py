"""Privacy helpers for hashing visitor identifiers without storing raw PII/IPs."""

from __future__ import annotations

import hashlib
from datetime import date

from django.conf import settings
from django.http import HttpRequest


def get_client_ip(request: HttpRequest) -> str:
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
    if forwarded:
        first_hop = forwarded.split(",")[0].strip()
        if first_hop:
            return first_hop
    return str(request.META.get("REMOTE_ADDR", "unknown"))


def hash_visitor(request: HttpRequest, *, rotate_daily: bool = False) -> str:
    """Return a non-reversible salted SHA-256 hash of visitor IP + User-Agent."""
    ip = get_client_ip(request)
    ua = str(request.META.get("HTTP_USER_AGENT", ""))[:180]
    day_token = date.today().isoformat() if rotate_daily else "static"
    raw = f"{settings.ANALYTICS_SALT}|{day_token}|{ip}|{ua}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:32]
