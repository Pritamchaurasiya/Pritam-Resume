from django.contrib import admin

from .models import TelemetryEvent, WebVitalMetric


@admin.register(TelemetryEvent)
class TelemetryEventAdmin(admin.ModelAdmin):
    list_display = ("event_name", "category", "path", "device_type", "created_at")
    list_filter = ("event_name", "device_type", "created_at")
    readonly_fields = ("event_name", "category", "path", "label", "value", "device_type", "session_hash", "created_at")


@admin.register(WebVitalMetric)
class WebVitalMetricAdmin(admin.ModelAdmin):
    list_display = ("metric_name", "value", "rating", "path", "created_at")
    list_filter = ("metric_name", "rating")
    readonly_fields = ("metric_name", "value", "rating", "path", "created_at")
