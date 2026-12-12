"""Privacy-first telemetry events and Core Web Vitals storage."""

from __future__ import annotations

from django.db import models


class TelemetryEvent(models.Model):
    event_name = models.CharField(max_length=64, db_index=True)
    category = models.CharField(max_length=64, default="interaction")
    path = models.CharField(max_length=200, default="/", db_index=True)
    label = models.CharField(max_length=160, blank=True)
    value = models.FloatField(null=True, blank=True)
    device_type = models.CharField(max_length=20, default="desktop")
    session_hash = models.CharField(max_length=64, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["event_name", "-created_at"])]

    def __str__(self) -> str:
        return f"{self.event_name} ({self.path})"


class WebVitalMetric(models.Model):
    class MetricName(models.TextChoices):
        LCP = "LCP", "Largest Contentful Paint"
        CLS = "CLS", "Cumulative Layout Shift"
        INP = "INP", "Interaction to Next Paint"
        FCP = "FCP", "First Contentful Paint"
        TTFB = "TTFB", "Time to First Byte"

    class Rating(models.TextChoices):
        GOOD = "good", "Good"
        NEEDS_IMPROVEMENT = "needs-improvement", "Needs Improvement"
        POOR = "poor", "Poor"

    metric_name = models.CharField(max_length=12, choices=MetricName.choices, db_index=True)
    value = models.FloatField()
    rating = models.CharField(max_length=24, choices=Rating.choices, default=Rating.GOOD)
    path = models.CharField(max_length=200, default="/", db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["metric_name", "-created_at"])]

    def __str__(self) -> str:
        return f"{self.metric_name}={self.value} ({self.rating})"
