from __future__ import annotations

from django.db import models


class AssistantQueryLog(models.Model):
    query_text = models.CharField(max_length=500)
    detected_language = models.CharField(max_length=8, default="en")
    source = models.CharField(max_length=32, default="db_rules")
    latency_ms = models.FloatField(default=0.0)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"[{self.detected_language}:{self.source}] {self.query_text[:50]}"
