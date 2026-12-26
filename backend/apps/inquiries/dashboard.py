"""Private client inbox. Portfolio visitors never receive a client list."""

import re
from datetime import timedelta
from urllib.parse import quote, urlencode
from uuid import UUID

from django import forms
from django.conf import settings
from django.contrib import messages
from django.contrib.auth.decorators import login_required, permission_required
from django.contrib.auth.views import LoginView
from django.core.paginator import Paginator
from django.db.models import CharField, Count, Max, Q, Value
from django.http import HttpResponseBadRequest, JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from django.utils.functional import cached_property
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_http_methods

from .models import ContactInquiry, MailState, OwnerAlert, WebsiteRequest
from .notifications import browser_retry, notify_owner, retryable, whatsapp_link
from .owner_alerts import configured, resume_alert

INBOX_PERMISSIONS = tuple(
    f"inquiries.{action}_{model}"
    for model in ("contactinquiry", "websiterequest")
    for action in ("view", "change")
)


class InboxLogin(LoginView):
    template_name = "ops/login.html"
    next_page = "client-inbox"


class CountedInbox(Paginator):
    """Reuse the tab totals instead of counting a union of every matching row."""

    def __init__(self, rows, total):
        self.total = total
        super().__init__(rows, 15)

    @cached_property
    def count(self):
        return self.total


def stamp(value):
    return value.isoformat(timespec="microseconds") if value else ""


@never_cache
@login_required(login_url="inbox-login")
@permission_required(INBOX_PERMISSIONS, raise_exception=True)
@require_http_methods(["GET"])
def activity(request):
    # Bounded, indexed lookups. Do not load the inbox or customer details on a timer.
    return JsonResponse(
        {
            key: stamp(
                model.objects.order_by("-created_at").values_list("created_at", flat=True).first()
            )
            for key, model in (("orders", WebsiteRequest), ("messages", ContactInquiry))
        }
    )


class OrderUpdate(forms.ModelForm):
    class Meta:
        model = WebsiteRequest
        fields = ("status", "follow_up", "quote_inr", "private_notes")
        widgets = {
            "follow_up": forms.DateInput(format="%Y-%m-%d", attrs={"type": "date"}),
            "private_notes": forms.Textarea(attrs={"rows": 2}),
        }


class MessageUpdate(forms.ModelForm):
    class Meta:
        model = ContactInquiry
        fields = ("status", "admin_notes")
        widgets = {"admin_notes": forms.Textarea(attrs={"rows": 2})}


def due_soon(today):
    return (Q(follow_up__lte=today) | Q(deadline__lte=today + timedelta(days=7))) & ~Q(
        status__in=["complete", "closed"]
    )


def update_item(request):
    kind = request.POST.get("kind")
    if kind not in ("order", "message"):
        return HttpResponseBadRequest()
    order = kind == "order"
    model = WebsiteRequest if order else ContactInquiry
    item = get_object_or_404(model, pk=forms.UUIDField().clean(request.POST["item"]))
    action = request.POST.get("action")
    if action == "flag":
        item.important = not item.important
        item.save(update_fields=["important"])
        messages.success(
            request, "Marked important." if item.important else "Removed from important."
        )
    elif action == "update":
        form = (OrderUpdate if order else MessageUpdate)(request.POST, instance=item)
        if not form.is_valid():
            messages.error(
                request, "Check the status, follow-up date or quote. Changes were not saved."
            )
        else:
            form.save(commit=False).save(update_fields=form.Meta.fields)
            messages.success(request, "Changes saved.")
    elif action == "resume-alert":
        if not resume_alert(item):
            return HttpResponseBadRequest()
        messages.success(request, "Owner alert queued. Refresh to check its status.")
    elif action == "confirm":
        if not model.objects.filter(retryable(), pk=item.pk).update(
            mail_status=MailState.CONFIRMED
        ):
            return HttpResponseBadRequest()
        messages.success(request, "Gmail receipt confirmed. No email was sent.")
    elif action == "browser-retry":
        payload = browser_retry(item)
        if payload is None:
            return JsonResponse({"error": "retry_unavailable"}, status=409)
        return JsonResponse(payload)
    elif action == "retry" and model.objects.filter(retryable(), pk=item.pk).exists():
        if notify_owner(item, retry=True):
            messages.success(request, "The email service accepted the notification.")
        else:
            messages.error(request, "Delivery could not be confirmed. The original is safe here.")
    else:
        return HttpResponseBadRequest()
    return redirect(request.get_full_path())


def index_rows(query, kind):
    return (
        query.order_by()
        .annotate(kind=Value(kind, output_field=CharField()))
        .values("pk", "created_at", "kind")
    )


def reference_filter(raw: str) -> tuple[str, Q]:
    """Look up an alert prefix by primary-key range, including any collisions."""
    code = raw.strip().removeprefix("#").lower()
    if re.fullmatch("[0-9a-f]{8}", code):
        low = UUID(hex=code.ljust(32, "0"))
        high = UUID(hex=code.ljust(32, "f"))
        return code, Q(pk__range=(low, high))
    if re.fullmatch(r"[0-9a-f]{32}|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}", code):
        key = UUID(code)
        return str(key), Q(pk=key)
    return "", Q(pk__in=[])


@never_cache
@login_required(login_url="inbox-login")
@permission_required(INBOX_PERMISSIONS, raise_exception=True)
@require_http_methods(["GET", "POST"])
def inbox(request):
    if request.method == "POST":
        try:
            return update_item(request)
        except (KeyError, forms.ValidationError):
            return HttpResponseBadRequest()

    today = timezone.localdate()
    orders = WebsiteRequest.objects.all()
    notes = ContactInquiry.objects.all()
    ready = configured()
    email_checks = retryable()
    whatsapp = Q(status=WebsiteRequest.Stage.NEW, consent=True, preferred_contact="WhatsApp")
    alert_checks = Q(
        owner_alert__in=[
            OwnerAlert.QUEUED,
            OwnerAlert.REJECTED,
            OwnerAlert.UNKNOWN,
            OwnerAlert.SENDING,
        ]
    )
    views = {
        "new": ("New", orders.filter(status="new"), notes.filter(status="new")),
        "whatsapp": ("WhatsApp replies", orders.filter(whatsapp), notes.none()),
        "orders": ("Orders", orders, notes.none()),
        "messages": ("Messages", orders.none(), notes),
        "important": ("Important", orders.filter(important=True), notes.filter(important=True)),
        "due": ("Due soon", orders.filter(due_soon(today)), notes.none()),
        "failed": ("Check email", orders.filter(email_checks), notes.filter(email_checks)),
        "all": ("All", orders, notes),
    }
    if ready:
        views["alerts"] = (
            "Check WhatsApp",
            orders.filter(alert_checks),
            notes.filter(alert_checks),
        )
    view = request.GET.get("view", "new")
    if view not in views:
        view = "new"
    label, filtered_orders, filtered_notes = views[view]
    shared = {
        "total": Count("pk"),
        "latest": Max("created_at"),
        "new": Count("pk", filter=Q(status="new")),
        "important": Count("pk", filter=Q(important=True)),
        "failed": Count("pk", filter=email_checks),
    }
    if ready:
        shared["alerts"] = Count("pk", filter=alert_checks)
    order_counts = orders.aggregate(
        **shared, due=Count("pk", filter=due_soon(today)), whatsapp=Count("pk", filter=whatsapp)
    )
    message_counts = notes.aggregate(**shared)
    counts = {key: order_counts[key] + message_counts[key] for key in shared if key != "latest"}
    counts.update(
        orders=order_counts["total"],
        messages=message_counts["total"],
        due=order_counts["due"],
        whatsapp=order_counts["whatsapp"],
        all=counts["total"],
    )
    tabs = [(key, title, counts[key]) for key, (title, _, _) in views.items()]
    # References span every stage, including closed items. Keep tab counts and
    # latest-event timestamps global so searching never raises a false alert.
    searching = bool(request.GET.get("ref", "").strip())
    reference = ""
    if searching:
        reference, match = reference_filter(request.GET["ref"])
        label = "Reference results"
        filtered_orders = orders.filter(match)
        filtered_notes = notes.filter(match)
        view = "reference"
    query = urlencode({"ref": reference} if searching else {"view": view})
    rows = (
        index_rows(filtered_orders, "order")
        .union(index_rows(filtered_notes, "message"), all=True)
        .order_by("-created_at", "kind", "pk")
    )
    paginator = Paginator(rows, 15) if searching else CountedInbox(rows, counts[view])
    page = paginator.get_page(request.GET.get("page"))
    by_type = {
        kind: qs.annotate(needs_retry=email_checks).in_bulk(
            [r["pk"] for r in page if r["kind"] == kind]
        )
        for kind, qs in (("order", orders), ("message", notes))
    }
    cards = []
    for row in page:
        item = by_type[row["kind"]].get(row["pk"])
        if not item:
            continue
        order = row["kind"] == "order"
        form = (OrderUpdate if order else MessageUpdate)(
            instance=item, auto_id=f"field-{item.pk}-%s"
        )
        cards.append(
            {
                "item": item,
                "order": order,
                "form": form,
                "kind": row["kind"],
                "whatsapp": whatsapp_link(item),
                "retry": item.needs_retry,
                "resume_alert": ready
                and item.owner_alert in (OwnerAlert.QUEUED, OwnerAlert.REJECTED),
                "reply": "mailto:"
                + quote(item.email, safe="@+")
                + "?"
                + urlencode({"subject": f"Your website enquiry · {str(item.pk)[:8]}"}).replace(
                    "+", "%20"
                ),
            }
        )

    response = render(
        request,
        "ops/inbox.html",
        {
            "page_title": "Client inbox · Pritam",
            "whatsapp_ready": ready,
            "latest_order": stamp(order_counts["latest"]),
            "latest_message": stamp(message_counts["latest"]),
            "browser_mail": settings.INQUIRY_MAIL_PROVIDER == "formsubmit",
            "mailbox": settings.NOTIFY_EMAIL,
            "label": label,
            "tabs": tabs,
            "view": view,
            "cards": cards,
            "page": page,
            "searching": searching,
            "reference": reference,
            "query": query,
            "refresh": reverse("client-inbox") + "?" + query,
            "today": today,
            "near": today + timedelta(days=7),
        },
    )
    response["Referrer-Policy"] = "same-origin"
    response["X-Robots-Tag"] = "noindex, nofollow"
    return response
