"""Async/eager notification tasks for contact inquiries and newsletter double opt-in."""

from __future__ import annotations

import logging

from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail

from .models import NewsletterSubscriber

logger = logging.getLogger(__name__)


@shared_task(ignore_result=True)
def send_newsletter_confirmation_task(subscriber_id: str) -> None:
    sub = NewsletterSubscriber.objects.filter(id=subscriber_id).first()
    if sub is None:
        return
    subject = "Confirm updates subscription — Pritam Chaurasiya"
    body = (
        "Thanks for requesting project and engineering blog updates.\n"
        f"Confirm subscription token: {sub.confirm_token}\n"
        f"Unsubscribe token: {sub.unsubscribe_token}\n"
    )
    try:
        send_mail(
            subject=subject,
            message=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[sub.email],
            fail_silently=True,
        )
    except Exception as exc:  # pragma: no cover
        logger.warning("Failed to dispatch newsletter confirmation email: %s", exc)
