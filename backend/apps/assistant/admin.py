from django.contrib import admin

from .models import AssistantQueryLog


@admin.register(AssistantQueryLog)
class AssistantQueryLogAdmin(admin.ModelAdmin):
    list_display = ("detected_language", "source", "latency_ms", "query_text", "created_at")
    list_filter = ("detected_language", "source", "created_at")
    readonly_fields = ("query_text", "detected_language", "source", "latency_ms", "created_at")
