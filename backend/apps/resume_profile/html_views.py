"""Responsive HTML views rendered directly by Django (/resume/live/)."""

from __future__ import annotations

from django.http import HttpRequest, HttpResponse
from django.shortcuts import render
from django.views.decorators.http import require_safe

from .pdf import render_resume_plain_text
from .services import get_resume_payload


@require_safe
def live_resume_view(request: HttpRequest) -> HttpResponse:
    payload = get_resume_payload()
    plain_text = render_resume_plain_text(payload)
    return render(
        request,
        "resume/live_resume.html",
        {
            "resume_data": payload,
            "plain_text": plain_text,
            "page_title": f"{payload.get('identity', {}).get('fullName', 'Pritam Chaurasiya')} — Live Résumé",
        },
    )
