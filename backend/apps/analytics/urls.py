from django.urls import path

from .views import AnalyticsSummaryView, TelemetryEventIngestView, WebVitalIngestView

urlpatterns = [
    path("analytics/events/", TelemetryEventIngestView.as_view(), name="analytics-events"),
    path("analytics/vitals/", WebVitalIngestView.as_view(), name="analytics-vitals"),
    path("analytics/summary/", AnalyticsSummaryView.as_view(), name="analytics-summary"),
]
