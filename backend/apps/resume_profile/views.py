"""API views for dynamic resume, portfolio CMS, A4 PDF, JSON Resume, and projects."""

from __future__ import annotations

from django.db.models import Q
from django.http import HttpRequest, HttpResponse
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Project
from .pdf import render_json_resume, render_resume_a4_pdf, render_resume_plain_text
from .services import compute_digest, get_portfolio_payload, get_resume_payload


def _etag_matches(request: HttpRequest, etag: str) -> bool:
    quoted = f'"{etag}"'
    incoming = request.META.get("HTTP_IF_NONE_MATCH", "")
    return incoming in (quoted, f"W/{quoted}", etag)


class ResumeDetailView(APIView):
    """Return structured, truth-checked résumé JSON with ETag caching."""

    throttle_scope = "anon"

    @extend_schema(summary="Get structured résumé payload", responses={200: OpenApiTypes.OBJECT})
    def get(self, request: Request) -> Response | HttpResponse:
        payload = get_resume_payload()
        etag = compute_digest(payload)
        if _etag_matches(request, etag):
            resp = HttpResponse(status=status.HTTP_304_NOT_MODIFIED)
            resp["ETag"] = f'"{etag}"'
            return resp

        response = Response(payload)
        response["ETag"] = f'"{etag}"'
        response["Cache-Control"] = "public, max-age=60, stale-while-revalidate=300"
        return response


class PortfolioDetailView(APIView):
    """Return full portfolio CMS payload (projects, capabilities, notes, FAQ, colophon)."""

    throttle_scope = "anon"

    @extend_schema(summary="Get full portfolio CMS payload", responses={200: OpenApiTypes.OBJECT})
    def get(self, request: Request) -> Response | HttpResponse:
        payload = get_portfolio_payload()
        etag = compute_digest(payload)
        if _etag_matches(request, etag):
            resp = HttpResponse(status=status.HTTP_304_NOT_MODIFIED)
            resp["ETag"] = f'"{etag}"'
            return resp

        response = Response(payload)
        response["ETag"] = f'"{etag}"'
        response["Cache-Control"] = "public, max-age=60, stale-while-revalidate=300"
        return response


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
        if _etag_matches(request, digest):
            resp = HttpResponse(status=status.HTTP_304_NOT_MODIFIED)
            resp["ETag"] = f'"{digest}"'
            return resp

        disposition = "attachment" if request.query_params.get("download") == "1" else "inline"
        response = HttpResponse(pdf_bytes, content_type="application/pdf")
        response["Content-Disposition"] = f'{disposition}; filename="Pritam-Chaurasiya-Resume.pdf"'
        response["Content-Length"] = str(len(pdf_bytes))
        response["ETag"] = f'"{digest}"'
        response["Cache-Control"] = "public, max-age=300, stale-while-revalidate=600"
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
        qs = Project.objects.all()
        category = request.query_params.get("category")
        proj_status = request.query_params.get("status")
        featured = request.query_params.get("featured")
        query = (request.query_params.get("q") or "").strip()

        if category and category != "all":
            qs = qs.filter(category=category)
        if proj_status:
            qs = qs.filter(status=proj_status)
        if featured in {"1", "true", "True"}:
            qs = qs.filter(is_featured=True)
        if query:
            qs = qs.filter(
                Q(title__icontains=query)
                | Q(tagline__icontains=query)
                | Q(description__icontains=query)
            )

        items = [
            {
                "id": p.slug,
                "slug": p.slug,
                "title": p.title,
                "tagline": p.tagline,
                "description": p.description,
                "longDescription": p.long_description,
                "category": p.category,
                "status": p.status,
                "statusLabel": p.status_label,
                "technologies": p.technologies,
                "liveUrl": p.live_url or None,
                "githubUrl": p.github_url or None,
                "image": p.image or None,
                "imageAlt": p.image_alt or None,
                "isFeatured": p.is_featured,
                "highlights": {
                    "implemented": p.implemented,
                    "inProgress": p.in_progress,
                    "planned": p.planned,
                },
                "architectureNotes": p.architecture_notes,
            }
            for p in qs
        ]
        return Response({"count": len(items), "results": items})


class ProjectDetailView(APIView):
    """Retrieve a single project by slug."""

    throttle_scope = "anon"

    @extend_schema(summary="Get single project details by slug", responses={200: OpenApiTypes.OBJECT})
    def get(self, request: Request, slug: str) -> Response:
        project = Project.objects.filter(slug=slug).first()
        if project is None:
            raise NotFound(detail=f"Project '{slug}' not found.")
        return Response(
            {
                "id": project.slug,
                "slug": project.slug,
                "title": project.title,
                "tagline": project.tagline,
                "description": project.description,
                "longDescription": project.long_description,
                "category": project.category,
                "status": project.status,
                "statusLabel": project.status_label,
                "technologies": project.technologies,
                "liveUrl": project.live_url or None,
                "githubUrl": project.github_url or None,
                "image": project.image or None,
                "imageAlt": project.image_alt or None,
                "isFeatured": project.is_featured,
                "highlights": {
                    "implemented": project.implemented,
                    "inProgress": project.in_progress,
                    "planned": project.planned,
                },
                "architectureNotes": project.architecture_notes,
            }
        )
