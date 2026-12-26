"""API views for dynamic resume, portfolio CMS, A4 PDF, JSON Resume, and projects."""

from __future__ import annotations

import hashlib
from typing import Any

from django.db.models import Q
from django.http import HttpRequest, HttpResponse
from django.urls import reverse
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.cache import get_or_set_versioned

from .models import Project
from .pdf import (
    render_json_resume,
    render_resume_a4_pdf,
    render_resume_plain_text,
    render_resume_qr_svg,
)
from .services import (
    _serialize_project,
    compute_digest,
    get_portfolio_payload,
    get_resume_payload,
)


def etag_matches(request: HttpRequest, etag: str) -> bool:
    """Check whether If-None-Match matches a strong, weak, or wildcard ETag."""
    quoted = f'"{etag}"'
    incoming = request.META.get("HTTP_IF_NONE_MATCH", "").strip()
    if not incoming:
        return False
    if incoming == "*":
        return True
    candidates = {part.strip() for part in incoming.split(",") if part.strip()}
    return bool(candidates & {quoted, f"W/{quoted}", etag})


def not_modified_response(etag: str, cache_control: str) -> HttpResponse:
    """Build a 304 Not Modified response preserving ETag and Cache-Control headers."""
    resp = HttpResponse(status=status.HTTP_304_NOT_MODIFIED)
    resp["ETag"] = f'"{etag}"'
    resp["Cache-Control"] = cache_control
    return resp


def _etag_json_response(
    request: Request,
    payload: Any,
    cache_control: str = "public, max-age=60, stale-while-revalidate=300",
) -> Response | HttpResponse:
    etag = compute_digest(payload)
    if etag_matches(request, etag):
        return not_modified_response(etag, cache_control)

    response = Response(payload)
    response["ETag"] = f'"{etag}"'
    response["Cache-Control"] = cache_control
    return response


class ResumeDetailView(APIView):
    """Return structured, truth-checked résumé JSON with ETag caching."""

    throttle_scope = "anon"

    @extend_schema(summary="Get structured résumé payload", responses={200: OpenApiTypes.OBJECT})
    def get(self, request: Request) -> Response | HttpResponse:
        return _etag_json_response(request, get_resume_payload())


class PortfolioDetailView(APIView):
    """Return full portfolio CMS payload (projects, capabilities, notes, FAQ, colophon)."""

    throttle_scope = "anon"

    @extend_schema(summary="Get full portfolio CMS payload", responses={200: OpenApiTypes.OBJECT})
    def get(self, request: Request) -> Response | HttpResponse:
        return _etag_json_response(request, get_portfolio_payload())


class ResumePdfView(APIView):
    """Stream cached A4 vector PDF résumé generated via ReportLab."""

    throttle_scope = "anon"

    @extend_schema(
        summary="Download or preview generated A4 vector PDF résumé",
        responses={200: OpenApiTypes.BINARY},
        parameters=[
            OpenApiParameter(
                name="download",
                type=str,
                required=False,
                description="Pass download=1 to force attachment download instead of inline view.",
            )
        ],
    )
    def get(self, request: Request) -> HttpResponse:
        payload = get_resume_payload()
        pdf_bytes, digest = render_resume_a4_pdf(payload)
        cache_control = "public, max-age=300, stale-while-revalidate=600"
        if etag_matches(request, digest):
            return not_modified_response(digest, cache_control)

        disposition = "attachment" if request.query_params.get("download") == "1" else "inline"
        response = HttpResponse(pdf_bytes, content_type="application/pdf")
        response["Content-Disposition"] = f'{disposition}; filename="Pritam-Chaurasiya-Resume.pdf"'
        response["Content-Length"] = str(len(pdf_bytes))
        response["ETag"] = f'"{digest}"'
        response["Cache-Control"] = cache_control
        return response


class ResumeQrView(APIView):
    """Stream cached vector SVG QR code pointing to the live résumé."""

    throttle_scope = "anon"

    @extend_schema(summary="Get SVG QR code linking to the live résumé", responses={200: OpenApiTypes.STR})
    def get(self, request: Request) -> HttpResponse:
        target_url = request.build_absolute_uri(reverse("live-resume"))
        etag = hashlib.sha256(target_url.encode("utf-8")).hexdigest()[:20]
        cache_control = "public, max-age=3600, stale-while-revalidate=86400"
        if etag_matches(request, etag):
            resp = not_modified_response(etag, cache_control)
            resp["Cross-Origin-Resource-Policy"] = "cross-origin"
            return resp

        svg_bytes = render_resume_qr_svg(target_url)
        response = HttpResponse(svg_bytes, content_type="image/svg+xml")
        response["Content-Length"] = str(len(svg_bytes))
        response["ETag"] = f'"{etag}"'
        response["Cache-Control"] = cache_control
        response["Cross-Origin-Resource-Policy"] = "cross-origin"
        return response


class ResumeTextView(APIView):
    """Plain-text ATS-friendly CV export."""

    throttle_scope = "anon"

    @extend_schema(summary="Export plain-text ATS CV", responses={200: OpenApiTypes.STR})
    def get(self, request: Request) -> HttpResponse:
        payload = get_resume_payload()
        text = render_resume_plain_text(payload)
        response = HttpResponse(text, content_type="text/plain; charset=utf-8")
        if request.query_params.get("download") == "1":
            response["Content-Disposition"] = 'attachment; filename="Pritam-Chaurasiya-Resume.txt"'
        response["Cache-Control"] = "public, max-age=120"
        return response


class JsonResumeView(APIView):
    """Standard JSON Resume (jsonresume.org) schema export."""

    throttle_scope = "anon"

    @extend_schema(summary="Export JSON Resume schema v1", responses={200: OpenApiTypes.OBJECT})
    def get(self, request: Request) -> Response:
        payload = get_resume_payload()
        data = render_json_resume(payload)
        response = Response(data)
        response["Cache-Control"] = "public, max-age=120"
        return response


class ProjectListView(APIView):
    """List and filter repository-verified projects."""

    throttle_scope = "anon"

    @extend_schema(
        operation_id="v1_projects_list",
        summary="List projects with optional category, status, featured, or search filters",
        responses={200: OpenApiTypes.OBJECT},
        parameters=[
            OpenApiParameter(name="category", type=str, required=False),
            OpenApiParameter(name="status", type=str, required=False),
            OpenApiParameter(name="featured", type=bool, required=False),
            OpenApiParameter(name="q", type=str, required=False),
        ],
    )
    def get(self, request: Request) -> Response:
        category = (request.query_params.get("category") or "").strip()
        proj_status = (request.query_params.get("status") or "").strip()
        featured = (request.query_params.get("featured") or "").strip()
        query = (request.query_params.get("q") or "").strip()

        norm_category = "" if not category or category == "all" else category
        norm_featured = "1" if featured in {"1", "true", "True"} else "0"
        filter_digest = compute_digest(
            {
                "category": norm_category,
                "status": proj_status,
                "featured": norm_featured,
                "q": query.lower(),
            }
        )

        def _fetch() -> dict[str, Any]:
            qs = Project.objects.all()
            if norm_category:
                qs = qs.filter(category=norm_category)
            if proj_status:
                qs = qs.filter(status=proj_status)
            if norm_featured == "1":
                qs = qs.filter(is_featured=True)
            if query:
                qs = qs.filter(
                    Q(title__icontains=query)
                    | Q(tagline__icontains=query)
                    | Q(description__icontains=query)
                )
            items = [_serialize_project(p) for p in qs]
            return {"count": len(items), "results": items}

        payload = get_or_set_versioned("resume_profile", f"projects:list:{filter_digest}", _fetch, timeout=300)
        return _etag_json_response(request, payload)


class ProjectDetailView(APIView):
    """Retrieve a single project by slug."""

    throttle_scope = "anon"

    @extend_schema(summary="Get single project details by slug", responses={200: OpenApiTypes.OBJECT})
    def get(self, request: Request, slug: str) -> Response | HttpResponse:
        def _fetch() -> dict[str, Any] | None:
            project = Project.objects.filter(slug=slug).first()
            return _serialize_project(project) if project is not None else None

        payload = get_or_set_versioned("resume_profile", f"projects:detail:{slug}", _fetch, timeout=300)
        if payload is None:
            raise NotFound(detail=f"Project '{slug}' not found.")
        return _etag_json_response(request, payload)
