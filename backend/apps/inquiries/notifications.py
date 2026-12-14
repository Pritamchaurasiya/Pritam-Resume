"""Dispatch privately to the site owner after intake has been saved."""

import logging
import re
from datetime import timedelta

import requests
from django.conf import settings
from django.core.mail import EmailMessage
from django.db.models import Q
from django.utils import timezone

from .models import ContactInquiry, MailState, WebsiteRequest

logger = logging.getLogger(__name__)
ORIGIN = "https://pritam-resume.pages.dev"
DASHBOARD = "https://pritam-resume-api.onrender.com/dashboard/"


def whatsapp_link(item):
    if (
        isinstance(item, WebsiteRequest)
        and item.consent
        and item.preferred_contact == "WhatsApp"
        and re.fullmatch(r"\+[1-9][0-9]{7,14}", item.mobile)
    ):
        return "https://wa.me/" + item.mobile[1:]
    return ""


def notification(item):
    order = isinstance(item, WebsiteRequest)
    subject = "Website request" if order else "Contact message"
    subject = f"[Pritam] {subject} · {str(item.pk)[:8]}"
    fields = {
        "name": item.name,
        "email": item.email,
        "message": item.requirements if order else item.message,
    }
    if order:
        fields.update(
            {
                "Reply by": item.preferred_contact,
                "Mobile": item.mobile,
                "WhatsApp reply": whatsapp_link(item),
                "Business": item.business,
                "Website": item.site_type,
                "Budget": f"INR {item.budget_inr:,}" if item.budget_inr else "Estimate requested",
                "Deadline": str(item.deadline or "Flexible"),
                "Pages": item.pages,
                "Features": ", ".join(item.features),
                "Assets": item.assets,
                "Reference site": item.reference_url,
            }
        )
    else:
        fields.update(
            {
                "Project": item.project_type,
                "Timeline": item.timeline,
                "Scope": str(item.scope_size),
                "Budget": item.budget,
            }
        )
    fields["Reference"] = str(item.pk)
    fields["Private inbox"] = DASHBOARD + ("?view=orders" if order else "?view=messages")
    return subject, {key: value for key, value in fields.items() if value}


def dispatch(item):
    subject, fields = notification(item)
    if settings.INQUIRY_MAIL_PROVIDER == "formsubmit":
        # A single activated form URL covers both intake paths. Never forward
        # arbitrary POST keys, request headers, account data, or private notes.
        form = ORIGIN + "/contact/"
        response = requests.post(
            "https://formsubmit.co/ajax/" + settings.NOTIFY_EMAIL,
            json={**fields, "_subject": subject, "_template": "table", "_url": form},
            headers={"Accept": "application/json", "Origin": ORIGIN, "Referer": form},
            timeout=(3.1, 8),
            allow_redirects=False,
        )
        return response.status_code == 200 and str(response.json().get("success")).lower() == "true"
    if settings.INQUIRY_MAIL_PROVIDER == "django" and not settings.EMAIL_BACKEND.endswith(
        ("console.EmailBackend", "dummy.EmailBackend")
    ):
        body = "\n\n".join(f"{key}: {value}" for key, value in fields.items())
        return (
            EmailMessage(
                subject,
                body,
                settings.DEFAULT_FROM_EMAIL,
                [settings.NOTIFY_EMAIL],
                reply_to=[item.email],
            ).send()
            == 1
        )
    return False


def retryable():
    stalled = timezone.now() - timedelta(minutes=3)
    return (
        Q(mail_status=MailState.FAILED)
        | Q(mail_status=MailState.SENDING, mail_attempted_at__lt=stalled)
        | Q(mail_status=MailState.QUEUED, created_at__lt=stalled)
    )


def notify_owner(item: ContactInquiry | WebsiteRequest, *, retry=False):
    row = type(item).objects.filter(pk=item.pk)
    eligible = retryable() if retry else Q(mail_status=MailState.QUEUED)
    if not row.filter(eligible).update(
        mail_status=MailState.SENDING, mail_attempted_at=timezone.now()
    ):
        return False
    try:
        accepted = dispatch(item)
    except (requests.RequestException, ValueError, AttributeError, OSError):
        accepted = False
    if not accepted:
        logger.warning("Owner notification unconfirmed for request %s", item.pk)
    row.update(mail_status=MailState.ACCEPTED if accepted else MailState.FAILED)
    return accepted
