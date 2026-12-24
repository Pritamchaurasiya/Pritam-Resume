"""Root URL routing for Pritam Resume Django Backend."""

from __future__ import annotations

from django.conf import settings
from django.contrib import admin
from django.contrib.auth.views import LogoutView
from django.http import HttpResponse
from django.urls import include, path, re_path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

from apps.accounts.views import ops_dashboard_view
from apps.core.views import healthz, readyz, serve_portfolio_static
from apps.inquiries.dashboard import InboxLogin, activity, inbox
from apps.inquiries.setup import setup_inbox
from apps.resume_profile.html_views import live_resume_view

_FAVICON_SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'
    '<rect width="32" height="32" rx="8" fill="#141311"/>'
    '<text x="16" y="21" font-family="monospace" font-size="14" font-weight="bold" '
    'text-anchor="middle" fill="#FAF9F6">p.</text></svg>'
)


def _favicon_view(_request):
    resp = HttpResponse(_FAVICON_SVG, content_type="image/svg+xml")
    resp["Cache-Control"] = "public, max-age=604800"
    return resp

api_v1_patterns = [
    path("", include("apps.accounts.urls")),
    path("", include("apps.resume_profile.urls")),
    path("", include("apps.inquiries.urls")),
    path("", include("apps.blog.urls")),
    path("", include("apps.arcade.urls")),
    path("", include("apps.assistant.urls")),
    path("", include("apps.analytics.urls")),
]

urlpatterns = [
    path("favicon.ico", _favicon_view, name="favicon"),
    path("healthz/", healthz, name="healthz"),
    path("readyz/", readyz, name="readyz"),
    path("api/schema/", SpectacularAPIView.as_view(), name="api-schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="api-schema"), name="api-docs"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="api-schema"), name="api-redoc"),
    path("api/v1/", include(api_v1_patterns)),
    path("resume/live/", live_resume_view, name="live-resume"),
    path("dashboard/", inbox, name="client-inbox"),
    path("dashboard/activity/", activity, name="inbox-activity"),
    path("dashboard/setup/", setup_inbox, name="inbox-setup"),
    path("dashboard/login/", InboxLogin.as_view(), name="inbox-login"),
    path("dashboard/logout/", LogoutView.as_view(next_page="inbox-login"), name="inbox-logout"),
    path("ops/", ops_dashboard_view, name="ops-dashboard"),
    path("admin/", admin.site.urls),
    path("", include("django_prometheus.urls")),
]

if getattr(settings, "SERVE_PORTFOLIO_STATIC", False):
    urlpatterns += [
        re_path(
            r"^(?!api/|admin/|healthz/|readyz/|resume/live/|ops/|metrics|static/|media/)(?P<path>.*)$",
            serve_portfolio_static,
            name="portfolio-static",
        ),
    ]
