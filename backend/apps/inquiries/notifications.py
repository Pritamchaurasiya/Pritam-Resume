"""Dispatch privately to the site owner after intake has been saved."""

import logging
import re
from datetime import timedelta

import requests
from django.conf import settings
from django.core import signing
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


class BrowserDelivery(Exception):
    """The mail service did not accept this server-side request."""


def provider_fields(item):
    subject, fields = notification(item)
    return {**fields, "_subject": subject, "_template": "table", "_url": ORIGIN + "/contact/"}


def dispatch(item):
    if settings.INQUIRY_MAIL_PROVIDER == "formsubmit":
        # A single activated form URL covers both intake paths. Never forward
        # arbitrary POST keys, request headers, account data, or private notes.
        form = ORIGIN + "/contact/"
        response = requests.post(
            "https://formsubmit.co/ajax/" + settings.NOTIFY_EMAIL,
            json=provider_fields(item),
            headers={"Accept": "application/json", "Origin": ORIGIN, "Referer": form},
            timeout=(5, 12),
            allow_redirects=False,
        )
        # Record only a category and HTTP status. Provider bodies may contain PII.
        if response.status_code != 200:
            logger.warning("Mail service response HTTP %s", response.status_code)
            if response.status_code in (400, 403, 405, 415, 422):
                raise BrowserDelivery()
            return False
        result = response.json()
        if str(result.get("success")).lower() == "true":
            return True
        logger.warning("Mail service did not accept submission")
        if str(result.get("success")).lower() == "false":
            raise BrowserDelivery()
        return False
    if settings.INQUIRY_MAIL_PROVIDER == "django" and not settings.EMAIL_BACKEND.endswith(
        ("console.EmailBackend", "dummy.EmailBackend")
    ):
        subject, fields = notification(item)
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
        | Q(mail_status__in=[MailState.SENDING, MailState.BROWSER], mail_attempted_at__lt=stalled)
        | Q(mail_status=MailState.QUEUED, created_at__lt=stalled)
    )


def notify_owner(item: ContactInquiry | WebsiteRequest, *, retry=False, browser=False):
    row = type(item).objects.filter(pk=item.pk)
    eligible = retryable() if retry else Q(mail_status=MailState.QUEUED)
    attempted = timezone.now()
    # The web app can use the activated FormSubmit AJAX endpoint directly.
    # Issue one receipt only after saving, without blocking the response on a
    # provider call. API integrations and older clients keep server delivery.
    if browser and not retry and settings.INQUIRY_MAIL_PROVIDER == "formsubmit":
        if row.filter(eligible).update(mail_status=MailState.BROWSER, mail_attempted_at=attempted):
            item.mail_attempted_at = attempted
            item.mail_status = MailState.BROWSER
        return False
    if not row.filter(eligible).update(mail_status=MailState.SENDING, mail_attempted_at=attempted):
        return False
    try:
        state = MailState.ACCEPTED if dispatch(item) else MailState.FAILED
    except (BrowserDelivery, requests.ConnectTimeout, requests.exceptions.SSLError) as exc:
        logger.warning("Mail submission unavailable (%s)", type(exc).__name__)
        state = MailState.FAILED if retry else MailState.BROWSER
    except (requests.RequestException, ValueError, AttributeError, OSError) as exc:
        # A read timeout can occur after acceptance. Do not automatically resend.
        logger.warning("Mail result unknown (%s)", type(exc).__name__)
        state = MailState.FAILED
    row.filter(mail_attempted_at=attempted).update(mail_status=state)
    item.mail_attempted_at = attempted
    item.mail_status = state
    return state == MailState.ACCEPTED


def delivery_receipt(item):
    """No customer fields are returned. Only the original POST can get a ticket."""
    if item.mail_status != MailState.BROWSER:
        return {}
    return {
        "delivery_ticket": signing.dumps(
            [item._meta.model_name, str(item.pk), item.mail_attempted_at.isoformat()],
            salt="inquiries.mail",
        )
    }


def browser_retry(item):
    """Reserve one owner-requested attempt. Never return private notes or credentials."""
    if settings.INQUIRY_MAIL_PROVIDER != "formsubmit":
        return None
    attempted = timezone.now()
    claimed = type(item).objects.filter(retryable(), pk=item.pk).update(
        mail_status=MailState.BROWSER, mail_attempted_at=attempted
    )
    if not claimed:
        return None
    item.mail_status = MailState.BROWSER
    item.mail_attempted_at = attempted
    return {
        **delivery_receipt(item),
        "recipient": settings.NOTIFY_EMAIL,
        "fields": provider_fields(item),
    }
