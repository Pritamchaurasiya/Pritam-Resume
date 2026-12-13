"""Admin interface for contact inquiries and newsletter subscribers with CSV export."""

from __future__ import annotations

import csv

from django.contrib import admin
from django.http import HttpResponse

from .models import ContactInquiry, NewsletterSubscriber, WebsiteRequest


@admin.action(description="Export selected inquiries as CSV")
def export_inquiries_csv(modeladmin, request, queryset):
    response = HttpResponse(content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="contact-inquiries.csv"'
    writer = csv.writer(response)
    writer.writerow(["ID", "Name", "Email", "Project Type", "Timeline", "Scope", "Status", "Created At", "Message"])
    for item in queryset:
        writer.writerow([item.id, item.name, item.email, item.project_type, item.timeline, item.scope_size, item.status, item.created_at, item.message])
    return response


@admin.register(ContactInquiry)
class ContactInquiryAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "project_type", "timeline", "status", "created_at")
    list_filter = ("status", "project_type", "timeline", "created_at")
    search_fields = ("name", "email", "message")
    readonly_fields = ("id", "idempotency_key", "ip_hash", "user_agent", "created_at", "updated_at")
    list_editable = ("status",)
    actions = [export_inquiries_csv]


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(admin.ModelAdmin):
    list_display = ("email", "status", "source", "created_at", "confirmed_at")
    list_filter = ("status", "source")
    search_fields = ("email",)
    readonly_fields = ("id", "confirm_token", "unsubscribe_token", "created_at", "confirmed_at")


@admin.register(WebsiteRequest)
class WebsiteRequestAdmin(admin.ModelAdmin):
    list_display = ("name", "site_type", "mobile", "email", "budget_inr", "deadline", "status", "follow_up", "created_at")
    list_filter = ("status", "created_at", "preferred_contact")
    search_fields = ("name", "business", "email", "mobile", "id")
    list_editable = ("status", "follow_up")
    exclude = ("submission_key",)
    readonly_fields = ("id", "created_at", "name", "email", "mobile", "preferred_contact", "business",
                       "site_type", "budget_inr", "deadline", "pages", "features", "requirements",
                       "reference_url", "assets", "consent")

    def has_add_permission(self, request):
        return False
