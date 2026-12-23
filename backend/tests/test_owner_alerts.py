from unittest.mock import patch
from uuid import uuid4

import pytest
import requests
from django.contrib.auth import get_user_model
from django.db import transaction
from django.test import override_settings

from apps.inquiries.models import ContactInquiry, MailState, OwnerAlert, WebsiteRequest
from apps.inquiries.owner_alerts import _deliver, configured, resume_alert, schedule_alert

pytestmark = pytest.mark.django_db
SETUP = {
    "WHATSAPP_ALERTS_ENABLED": True,
    "WHATSAPP_ACCESS_TOKEN": "unit-test-placeholder",
    "WHATSAPP_PHONE_NUMBER_ID": "123456789012",
    "WHATSAPP_OWNER_TO": "12025550123",
    "WHATSAPP_ALERT_TEMPLATE": "portfolio_inbox_alert",
    "WHATSAPP_TEMPLATE_LANGUAGE": "en_US",
    "WHATSAPP_GRAPH_VERSION": "v25.0",
}


@override_settings(**SETUP, INQUIRY_MAIL_PROVIDER="formsubmit")
@patch("apps.inquiries.owner_alerts._enqueue")
@pytest.mark.parametrize("order", (True, False))
def test_once_per_committed_enquiry(queue, api_client, django_capture_on_commit_callbacks, order):
    data = {
        "name": "Example Client",
        "email": "client@example.org",
        "mail_transport": "browser",
    }
    if order:
        model, label, url = WebsiteRequest, "Website request", "/api/v1/website-requests/"
        data.update(
            mobile="+12025550135",
            preferred_contact="Email",
            site_type="Business",
            pages="1 to 5",
            budget_inr=None,
            features=[],
            assets="Ready",
            consent=True,
            requirements="Create a website for the team.",
            submission_key=str(uuid4()),
        )
    else:
        model, label, url = ContactInquiry, "Priority message", "/api/v1/contact/inquiries/"
        data.update(message="Client private details.", timeline="ASAP", idempotency_key="alert-id")
    with django_capture_on_commit_callbacks(execute=True):
        for status in [201, 200]:
            result = api_client.post(url, data, format="json")
            assert result.status_code == status
            assert b"owner_alert" not in result.content
        queue.assert_not_called()
    item = model.objects.get()
    queue.assert_called_once_with(model, item.pk, label)
    assert item.owner_alert == OwnerAlert.QUEUED and item.mail_status == MailState.BROWSER


@override_settings(**SETUP)
@patch("apps.inquiries.owner_alerts.requests.post")
def test_worker_claim_and_private_payload(post):
    item = ContactInquiry.objects.create(
        name="Example Client",
        email="client@example.org",
        message="Confidential",
        owner_alert=OwnerAlert.QUEUED,
    )
    post.return_value.status_code = 200
    post.return_value.json.return_value = {"messages": [{"id": "sample"}]}
    for _ in range(2):
        _deliver(ContactInquiry, item.pk, "Contact message")
    assert post.call_count == 1
    item.refresh_from_db()
    assert item.owner_alert == OwnerAlert.ACCEPTED
    assert not resume_alert(item)
    kwargs = post.call_args.kwargs
    body = kwargs["json"]
    assert body["to"] == SETUP["WHATSAPP_OWNER_TO"]
    assert body["template"]["components"][0]["parameters"] == [
        {"type": "text", "text": "Contact message"},
        {"type": "text", "text": str(item.pk)[:8]},
    ]
    assert "Confidential" not in str(body) and "example.org" not in str(body)
    assert not kwargs["allow_redirects"]


@override_settings(**SETUP)
@patch("apps.inquiries.owner_alerts.requests.post")
def test_unknown_delivery_never_logs_token_or_replays(post, caplog):
    item = ContactInquiry.objects.create(owner_alert=OwnerAlert.QUEUED)
    post.side_effect = requests.ReadTimeout(SETUP["WHATSAPP_ACCESS_TOKEN"])
    _deliver(ContactInquiry, item.pk, "Contact message")
    item.refresh_from_db()
    assert item.owner_alert == OwnerAlert.UNKNOWN
    assert SETUP["WHATSAPP_ACCESS_TOKEN"] not in caplog.text
    assert not resume_alert(item)
    assert post.call_count == 1


@override_settings(**SETUP)
@patch("apps.inquiries.owner_alerts._enqueue")
def test_only_owner_can_resume_rejected_alert(
    queue, client, staff_user, django_capture_on_commit_callbacks
):
    item = ContactInquiry.objects.create(owner_alert=OwnerAlert.REJECTED)
    data = {"kind": "message", "item": str(item.pk), "action": "resume-alert"}
    with django_capture_on_commit_callbacks(execute=True):
        assert client.post("/dashboard/", data).url.startswith("/dashboard/login/")
        client.force_login(staff_user)
        assert b"Resume owner alert" in client.get("/dashboard/?view=alerts").content
        assert client.post("/dashboard/", data).status_code == 302
    queue.assert_called_once_with(ContactInquiry, item.pk, "Contact message")
    item.refresh_from_db()
    assert item.owner_alert == OwnerAlert.QUEUED


@override_settings(**SETUP)
@patch("apps.inquiries.owner_alerts._enqueue")
def test_rollback_off_and_invalid_recipient(queue, django_capture_on_commit_callbacks):
    with django_capture_on_commit_callbacks(execute=True):
        with transaction.atomic():
            schedule_alert(ContactInquiry.objects.create(owner_alert=OwnerAlert.QUEUED))
            transaction.set_rollback(True)
        assert not resume_alert(ContactInquiry.objects.create())
        with override_settings(WHATSAPP_OWNER_TO="@username"):
            assert not configured()
            schedule_alert(ContactInquiry(owner_alert=OwnerAlert.QUEUED))
        with override_settings(WHATSAPP_ALERTS_ENABLED=False):
            assert not configured()
    queue.assert_not_called()


def test_private_activity_returns_only_timestamps(client, staff_user):
    path = "/dashboard/activity/"
    assert client.get(path).status_code == 302
    client.force_login(get_user_model().objects.create_user("no_access"))
    assert client.get(path).status_code == 403
    client.force_login(staff_user)
    item = ContactInquiry.objects.create(
        name="Example", email="never@example.org", message="Confidential"
    )
    result = client.get(path)
    assert "no-store" in result["Cache-Control"]
    assert result.json() == {
        "orders": "",
        "messages": item.created_at.isoformat(timespec="microseconds"),
    }
    assert client.post(path).status_code == 405
    page = client.get("/dashboard/")
    assert b"WhatsApp off" in page.content and b"{{1}}" in page.content


def test_filtered_pagination_has_no_extra_count(client, staff_user, django_assert_max_num_queries):
    client.force_login(staff_user)
    ContactInquiry.objects.bulk_create([ContactInquiry(important=i < 16) for i in range(20)])
    with django_assert_max_num_queries(6) as captured:
        result = client.get("/dashboard/?view=important&page=2")
    assert b"Page 2 of 2" in result.content and len(result.context["cards"]) == 1
    assert not any("COUNT(*) FROM (" in row["sql"].upper() for row in captured)
