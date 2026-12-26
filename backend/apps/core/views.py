"""Health, readiness, and optional single-origin Portfolio static asset views."""

from __future__ import annotations

import mimetypes
import os
import time
from pathlib import Path

from django.conf import settings
from django.core.cache import cache
from django.db import connection
from django.http import FileResponse, Http404, HttpRequest, HttpResponse, JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_safe


@never_cache
@require_safe
def healthz(request: HttpRequest) -> JsonResponse:
    """Zero-DB ultra-fast liveness probe with deployed commit traceability."""
    commit = (
        os.environ.get("RENDER_GIT_COMMIT")
        or os.environ.get("GIT_COMMIT")
        or "unknown"
    )
    return JsonResponse(
        {
            "status": "ok",
            "service": "pritam-resume-backend",
            "commit": commit,
        }
    )


@never_cache
@require_safe
def readyz(request: HttpRequest) -> JsonResponse:
    """Readiness probe verifying database connectivity, SQLite WAL mode, and cache."""
    started = time.perf_counter()
    db_ok = False
    journal_mode = None
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1;")
            cursor.fetchone()
            if connection.vendor == "sqlite":
                cursor.execute("PRAGMA journal_mode;")
                row = cursor.fetchone()
                journal_mode = row[0] if row else None
        db_ok = True
    except Exception:
        db_ok = False

    cache_ok = False
    try:
        probe_key = "readyz:probe"
        cache.set(probe_key, "1", timeout=5)
        cache_ok = cache.get(probe_key) == "1"
    except Exception:
        cache_ok = False

    healthy = db_ok and cache_ok
    elapsed_ms = round((time.perf_counter() - started) * 1000.0, 2)
    payload = {
        "status": "ready" if healthy else "degraded",
        "database": {
            "ok": db_ok,
            "vendor": connection.vendor,
            "journal_mode": journal_mode,
        },
        "cache": {"ok": cache_ok},
        "latency_ms": elapsed_ms,
    }
    return JsonResponse(payload, status=200 if healthy else 503)


def _safe_resolve(root: Path, rel_path: str) -> Path | None:
    clean = rel_path.lstrip("/")
    candidate = (root / clean).resolve()
    root_resolved = root.resolve()
    if not candidate.is_relative_to(root_resolved):
        return None
    if candidate.is_file():
        return candidate
    if clean.endswith(".txt") and "__next." in clean:
        parts = clean.rsplit("/", 1)
        prefix = f"{parts[0]}/" if len(parts) == 2 else ""
        filename = parts[-1]
        if filename.startswith("__next.") and filename.count(".") >= 2:
            # Handle Next.js 16 nested RSC payloads e.g. __next.blog.__PAGE__.txt -> __next.blog/__PAGE__.txt
            first_dot = filename.find(".", len("__next."))
            if first_dot != -1:
                dir_part = filename[:first_dot]
                rest_part = filename[first_dot + 1 : -4].replace(".", "/") + ".txt"
                rsc_candidate = (root / f"{prefix}{dir_part}/{rest_part}").resolve()
                if rsc_candidate.is_relative_to(root_resolved) and rsc_candidate.is_file():
                    return rsc_candidate
    index_candidate = (candidate / "index.html").resolve()
    if index_candidate.is_relative_to(root_resolved) and index_candidate.is_file():
        return index_candidate
    html_candidate = candidate.with_suffix(".html")
    if html_candidate.is_relative_to(root_resolved) and html_candidate.is_file():
        return html_candidate
    return None


@require_safe
def serve_portfolio_static(request: HttpRequest, path: str = "") -> HttpResponse:
    """Serve built Portfolio/out static bundle when single-origin mode is enabled."""
    if not getattr(settings, "SERVE_PORTFOLIO_STATIC", False):
        raise Http404("Static portfolio serving is disabled.")

    out_dir = Path(settings.PORTFOLIO_OUT_DIR)
    if not out_dir.is_dir():
        raise Http404("Portfolio/out build directory not found. Run 'npm run build' in Portfolio/.")

    target = _safe_resolve(out_dir, path)
    status_code = 200
    if target is None:
        fallback_404 = (out_dir / "404.html").resolve()
        if fallback_404.is_file():
            target = fallback_404
            status_code = 404
        else:
            raise Http404("Requested portfolio path not found.")

    content_type, _ = mimetypes.guess_type(str(target))
    response = FileResponse(
        target.open("rb"),
        status=status_code,
        content_type=content_type or "application/octet-stream",
    )
    rel_posix = target.relative_to(out_dir.resolve()).as_posix()
    if status_code != 200:
        response["Cache-Control"] = "no-store"
    elif rel_posix.startswith("_next/static/"):
        response["Cache-Control"] = "public, max-age=31536000, immutable"
    elif target.suffix in {".svg", ".jpg", ".jpeg", ".png", ".webp", ".woff2"}:
        response["Cache-Control"] = "public, max-age=2592000, must-revalidate"
    else:
        response["Cache-Control"] = "public, max-age=300, must-revalidate"
    return response
