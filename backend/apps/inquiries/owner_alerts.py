"""Private WhatsApp alerts for the site owner. Never send a client's details."""

import logging
import re
from concurrent.futures import ThreadPoolExecutor
from threading import BoundedSemaphore

import requests
from django.conf import settings
from django.db import DatabaseError, connections, transaction

from .models import OwnerAlert, WebsiteRequest

logger = logging.getLogger(__name__)
_pool = ThreadPoolExecutor(max_workers=2, thread_name_prefix="whatsapp")
_slots = BoundedSemaphore(24)


def configured() -> bool:
    return bool(
        settings.WHATSAPP_ALERTS_ENABLED
        and settings.WHATSAPP_ACCESS_TOKEN
        and re.fullmatch(r"[1-9][0-9]{5,23}", settings.WHATSAPP_PHONE_NUMBER_ID)
        and re.fullmatch(r"[1-9][0-9]{7,14}", settings.WHATSAPP_OWNER_TO)
        and re.fullmatch(r"[a-z0-9_]{1,128}", settings.WHATSAPP_ALERT_TEMPLATE)
        and re.fullmatch(r"[a-z]{2,3}(_[A-Z]{2})?", settings.WHATSAPP_TEMPLATE_LANGUAGE)
        and re.fullmatch(r"v[1-9][0-9]*\.0", settings.WHATSAPP_GRAPH_VERSION)
    )


def initial_state():
    return OwnerAlert.QUEUED if configured() else None


def _send(label: str, reference: str) -> OwnerAlert:
    endpoint = (
        f"https://graph.facebook.com/{settings.WHATSAPP_GRAPH_VERSION}/"
        f"{settings.WHATSAPP_PHONE_NUMBER_ID}/messages"
    )
    template = {
        "name": settings.WHATSAPP_ALERT_TEMPLATE,
        "language": {"code": settings.WHATSAPP_TEMPLATE_LANGUAGE},
        "components": [
            {
                "type": "body",
                "parameters": [
                    {"type": "text", "text": label},
                    {"type": "text", "text": reference},
                ],
            }
        ],
    }
    try:
        response = requests.post(
            endpoint,
            headers={"Authorization": f"Bearer {settings.WHATSAPP_ACCESS_TOKEN}"},
            json={
                "messaging_product": "whatsapp",
                "to": settings.WHATSAPP_OWNER_TO,
                "type": "template",
                "template": template,
            },
            timeout=(3, 8),
            allow_redirects=False,
        )
        if response.status_code == 200:
            messages = response.json().get("messages")
            if isinstance(messages, list) and messages and messages[0].get("id"):
                return OwnerAlert.ACCEPTED
        if response.status_code in {400, 401, 403, 404, 429}:
            return OwnerAlert.REJECTED
        logger.warning("Owner alert unconfirmed (HTTP %s)", response.status_code)
    except (requests.RequestException, ValueError, AttributeError, OSError):
        # A read timeout may follow acceptance. Never log headers or provider bodies.
        logger.warning("Owner alert unconfirmed (provider unavailable)")
    return OwnerAlert.UNKNOWN


def _deliver(model, key, label):
    if not configured():
        return
    row = model.objects.filter(pk=key)
    # Claim at execution time, so lost work before this point stays resumable.
    if row.filter(owner_alert=OwnerAlert.QUEUED).update(owner_alert=OwnerAlert.SENDING):
        state = _send(label, str(key)[:8])
        row.filter(owner_alert=OwnerAlert.SENDING).update(owner_alert=state)


def _worker(model, key, label):
    try:
        _deliver(model, key, label)
    except DatabaseError:
        logger.warning("Owner alert database unavailable")
    finally:
        # Threads outside Django's request lifecycle must release their own connections.
        connections.close_all()
        _slots.release()


def _enqueue(model, key, label):
    if not _slots.acquire(blocking=False):
        logger.warning("Owner alert queue full")
        return
    try:
        _pool.submit(_worker, model, key, label)
    except RuntimeError:
        _slots.release()
        logger.warning("Owner alert queue unavailable")


def schedule_alert(item):
    if item.owner_alert != OwnerAlert.QUEUED or not configured():
        return
    if isinstance(item, WebsiteRequest):
        label = "Website request"
    elif item.timeline == "ASAP":
        label = "Priority message"
    else:
        label = "Contact message"
    model, key = type(item), item.pk
    transaction.on_commit(lambda: _enqueue(model, key, label), robust=True)


def resume_alert(item):
    """Only pending or explicitly rejected sends are safe to retry."""
    if not configured():
        return False
    if item.owner_alert == OwnerAlert.REJECTED:
        if (
            not type(item)
            .objects.filter(pk=item.pk, owner_alert=OwnerAlert.REJECTED)
            .update(owner_alert=OwnerAlert.QUEUED)
        ):
            return False
        item.owner_alert = OwnerAlert.QUEUED
    if item.owner_alert != OwnerAlert.QUEUED:
        return False
    schedule_alert(item)
    return True
