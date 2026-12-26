import hashlib
import uuid
from datetime import timedelta
from unittest.mock import patch

import pytest
import requests
from django.contrib.auth import get_user_model
from django.core import mail
from django.test import Client, override_settings
from django.utils import timezone

from apps.inquiries.dashboard import INBOX_PERMISSIONS
from apps.inquiries.models import ContactInquiry, InboxInvite, MailState, WebsiteRequest
from apps.inquiries.notifications import notification, whatsapp_link

pytestmark = pytest.mark.django_db


@pytest.fixture
def order():
    return dict(
        name="Client Example",
        email="customer@example.org",
        mobile="9876543210",
        preferred_contact="WhatsApp",
        site_type="Business",
        budget_inr=50000,
        deadline=(timezone.localdate() + timedelta(days=2)).isoformat(),
        pages="1 to 5",
        features=["Booking"],
        assets="Need help",
        requirements="Book a visit on a phone. <b>Example</b>",
        consent=True,
        submission_key=str(uuid.uuid4()),
    )


def test_email_and_privacy(api_client, order):
    path = "/api/v1/website-requests/"
    assert api_client.post(path, order, format="json").status_code == 201
    assert api_client.post(path, order, format="json").status_code == 200
    (message,) = mail.outbox
    item = WebsiteRequest.objects.get()
    assert message.to == ["pritamgamingxyz@gmail.com"] and message.reply_to == [order["email"]]
    assert "https://wa.me/919876543210" in message.body
    assert item.mail_status == MailState.ACCEPTED
    assert "50,000" in message.body and order["submission_key"] not in message.body
    item.preferred_contact = "Email"
    item.private_notes = "Internal only"
    assert not whatsapp_link(item)
    assert "Internal only" not in str(notification(item))
    item.preferred_contact = "WhatsApp"
    item.consent = False
    assert not whatsapp_link(item)


@override_settings(INQUIRY_MAIL_PROVIDER="formsubmit")
@patch("apps.inquiries.notifications.requests.post")
def test_delivery_failure_and_retry(post, api_client, order, client, staff_user):
    post.side_effect = requests.Timeout("Timeout")
    res = api_client.post("/api/v1/website-requests/", order, format="json")
    assert res.status_code == 201
    item = WebsiteRequest.objects.get()
    assert item.mail_status == MailState.FAILED
    args = post.call_args
    assert args.args[0] == "https://formsubmit.co/ajax/pritamgamingxyz@gmail.com"
    assert args.kwargs["json"]["message"] == order["requirements"]
    client.force_login(staff_user)
    assert b"Retry email" in client.get("/dashboard/?view=failed").content
    data = {"kind": "order", "item": str(item.pk), "action": "retry"}
    post.side_effect = None
    post.return_value.status_code = 200
    post.return_value.json.return_value = {"success": "false"}
    assert client.post("/dashboard/", data).status_code == 302
    item.refresh_from_db()
    assert item.mail_status == MailState.FAILED
    post.return_value.json.return_value = {"success": "true"}
    assert client.post("/dashboard/", data).status_code == 302
    item.refresh_from_db()
    assert item.mail_status == MailState.ACCEPTED
    assert client.post("/dashboard/", data).status_code == 400
    assert post.call_count == 3


@override_settings(INQUIRY_MAIL_PROVIDER="formsubmit")
@patch("apps.inquiries.notifications.requests.post")
def test_contact_mail(post, api_client):
    post.return_value.status_code = 200
    post.return_value.json.return_value = {"success": True}
    data = {
        "name": "Sample",
        "email": "test@example.org",
        "message": "A project inquiry",
        "idempotency_key": "my-key",
    }
    assert api_client.post("/api/v1/contact/inquiries/", data, format="json").status_code == 201
    assert post.call_args.kwargs["json"]["email"] == data["email"]
    assert ContactInquiry.objects.get().mail_status == MailState.ACCEPTED
    dup = api_client.post("/api/v1/contact/inquiries/", data, format="json")
    assert dup.status_code == 200 and data["email"] not in dup.content.decode()
    assert post.call_count == 1


def test_dashboard_access_and_actions(api_client, order, client, staff_user):
    api_client.post("/api/v1/website-requests/", order, format="json")
    note = ContactInquiry.objects.create(
        name="Another", email="test@example.org", message="Test contact message"
    )
    item = WebsiteRequest.objects.get()
    page = "/dashboard/"
    assert client.get(page).url == "/dashboard/login/?next=/dashboard/"
    client.force_login(get_user_model().objects.create_user("no_access"))
    assert client.get(page).status_code == 403
    client.force_login(staff_user)
    r = client.get(page)
    assert r.status_code == 200 and "no-store" in r["Cache-Control"]
    assert b"wa.me/919876543210" in r.content and b"Test contact message" in r.content
    assert b"&lt;b&gt;Example&lt;/b&gt;" in r.content
    for tab in ["orders", "messages", "important", "due", "failed", "all"]:
        response = client.get(page, {"view": tab})
        assert response.status_code == 200
        assert (b"Client Example" in response.content) == (tab in ["orders", "due", "all"])
    data = {"kind": "order", "item": str(item.pk)}
    assert client.post(page, {**data, "action": "flag"}).status_code == 302
    assert b"Client Example" in client.get(page, {"view": "important"}).content
    client.post(
        page,
        {
            **data,
            "action": "update",
            "status": "quoted",
            "private_notes": "My note",
            "quote_inr": 12900,
        },
    )
    item.refresh_from_db()
    assert item.quote_inr == 12900 and item.status == "quoted" and item.private_notes == "My note"
    assert b"Client Example" not in client.get(page).content
    client.post(
        page,
        {
            "kind": "message",
            "item": note.pk,
            "action": "update",
            "status": "replied",
            "admin_notes": "Done",
        },
    )
    note.refresh_from_db()
    assert note.status == "replied" and note.admin_notes == "Done"
    strict = Client(enforce_csrf_checks=True)
    strict.force_login(staff_user)
    assert strict.post(page, {**data, "action": "flag"}).status_code == 403


def test_owner_invite(client, settings):
    token = uuid.uuid4().hex
    invite = InboxInvite.objects.create(
        digest=hashlib.sha256(token.encode()).hexdigest(),
        expires_at=timezone.now() - timedelta(days=1),
    )
    url = "/dashboard/setup/"
    password = uuid.uuid4().hex
    payload = {"invite": token, "new_password1": password, "new_password2": password}
    assert client.get(url).status_code == 200
    assert client.post(url, payload).status_code == 400
    invite.expires_at = timezone.now() + timedelta(days=1)
    invite.save()
    assert client.post(url, {**payload, "invite": "bad"}).status_code == 400
    assert client.post(url, {**payload, "new_password2": "bad"}).status_code == 200
    assert client.post(url, payload).url == "/dashboard/#inbox"
    user = get_user_model().objects.get()
    assert user.has_perms(INBOX_PERMISSIONS) and len(user.get_all_permissions()) == 4
    assert not user.is_staff and not user.is_superuser
    assert client.get("/dashboard/").status_code == 200
    assert client.get("/admin/").status_code == 302
    assert client.post("/dashboard/logout/").status_code == 302
    assert client.post(url, payload).status_code == 400
    assert (
        client.post(
            "/dashboard/login/", {"username": settings.NOTIFY_EMAIL, "password": password}
        ).url
        == "/dashboard/"
    )


@override_settings(INQUIRY_MAIL_PROVIDER="formsubmit")
@patch("apps.inquiries.notifications.requests.post")
def test_rejected_server_mail_offers_one_browser_attempt(post, api_client, order):
    post.return_value.status_code = 403
    path = "/api/v1/website-requests/"
    receipt = api_client.post(path, order, format="json").json()
    assert "delivery_ticket" in receipt and "email" not in receipt
    assert WebsiteRequest.objects.get().mail_status == MailState.BROWSER
    assert "delivery_ticket" not in api_client.post(path, order, format="json").json()
    report = "/api/v1/mail/report/"
    assert api_client.post(report, {"ticket": "fake"}, format="json").status_code == 400
    data = {"ticket": receipt["delivery_ticket"]}
    for _ in range(2):
        assert api_client.post(report, data, format="json").status_code == 204
    assert WebsiteRequest.objects.get().mail_status == MailState.REPORTED
    assert post.call_count == 1


@override_settings(INQUIRY_MAIL_PROVIDER="formsubmit")
@patch("apps.inquiries.notifications.requests.post")
def test_timeouts_do_not_duplicate_notifications(post, api_client, order):
    post.side_effect = requests.ReadTimeout()
    result = api_client.post("/api/v1/website-requests/", order, format="json")
    assert "delivery_ticket" not in result.json()
    assert WebsiteRequest.objects.get().mail_status == MailState.FAILED


@override_settings(INQUIRY_MAIL_PROVIDER="formsubmit")
@patch("apps.inquiries.notifications.requests.post")
def test_owner_browser_retry_private_and_single_use(post, client, staff_user, order):
    item = WebsiteRequest.objects.create(**order, mail_status=MailState.FAILED, private_notes="secret note")
    data = {"action": "browser-retry", "item": str(item.pk), "kind": "order"}
    assert client.post("/dashboard/", data).status_code == 302
    client.force_login(staff_user)
    page = client.get("/dashboard/?view=failed")
    assert b"Find in Gmail" in page.content and b"inbox-mail.js" in page.content
    response = client.post("/dashboard/", data)
    assert "no-store" in response["Cache-Control"]
    content = response.json()
    assert content["fields"]["Reference"] == str(item.pk)
    assert content["fields"]["message"] == item.requirements
    assert "secret note" not in str(content) and str(item.submission_key) not in str(content)
    assert client.post("/dashboard/", data).status_code == 409
    assert client.post("/api/v1/mail/report/", {"ticket": content["delivery_ticket"]}).status_code == 204
    item.refresh_from_db()
    assert item.mail_status == MailState.REPORTED
    assert client.post("/dashboard/", data).status_code == 409
    post.assert_not_called()


@override_settings(INQUIRY_MAIL_PROVIDER="formsubmit")
@patch("apps.inquiries.notifications.requests.post")
def test_confirm_existing_email_never_resends(post, client, staff_user):
    item = ContactInquiry.objects.create(
        name="Example", email="client@example.com", message="Quote", mail_status=MailState.FAILED
    )
    data = {"action": "confirm", "item": str(item.pk), "kind": "message"}
    assert client.post("/dashboard/", data).status_code == 302
    client.force_login(staff_user)
    assert client.post("/dashboard/", data).status_code == 302
    item.refresh_from_db()
    assert item.mail_status == MailState.CONFIRMED
    assert client.post("/dashboard/", {**data, "action": "browser-retry"}).status_code == 409
    assert b"Retry email" not in client.get("/dashboard/?view=failed").content
    post.assert_not_called()


@pytest.mark.parametrize("is_order", [True, False])
@override_settings(INQUIRY_MAIL_PROVIDER="formsubmit")
@patch("apps.inquiries.notifications.requests.post")
def test_browser_transport_saves_first_and_never_dispatches_twice(post, is_order, api_client, order):
    body = order if is_order else {
        "name": "Example", "email": "customer@example.org",
        "message": "Please provide an estimate.", "idempotency_key": "inquiry-1",
    }
    path = "/api/v1/website-requests/" if is_order else "/api/v1/contact/inquiries/"
    model = WebsiteRequest if is_order else ContactInquiry
    body["mail_transport"] = "browser"
    first = api_client.post(path, body, format="json")
    assert first.status_code == 201 and first.json()["delivery_ticket"]
    assert "no-store" in first["Cache-Control"]
    assert model.objects.get().mail_status == MailState.BROWSER
    duplicate = api_client.post(path, body, format="json")
    assert duplicate.status_code == 200 and "delivery_ticket" not in duplicate.json()
    assert api_client.post(path, {**body, "name": "Changed"}, format="json").status_code == 409
    assert model.objects.count() == 1
    assert api_client.post(
        "/api/v1/mail/report/", {"ticket": first.json()["delivery_ticket"]}, format="json"
    ).status_code == 204
    assert model.objects.get().mail_status == MailState.REPORTED
    post.assert_not_called()


def test_private_reference_lookup_including_collisions(client, staff_user, order):
    key = uuid.UUID("0abcdef0-4321-4657-8621-000000000000")
    order["mobile"] = "+919876543210"
    item = WebsiteRequest.objects.create(pk=key, status="closed", **order)
    first = ContactInquiry.objects.create(pk=uuid.UUID("0abcdef0" + "0" * 24), name="First result")
    last = ContactInquiry.objects.create(pk=uuid.UUID("0abcdef0" + "f" * 24), name="Last result")
    other = ContactInquiry.objects.create(pk=uuid.UUID("0abcdef1" + "0" * 24), name="Outside scope")
    _, fields = notification(item)
    assert fields["Private inbox"].endswith(f"/dashboard/?ref={key}")
    assert client.get("/dashboard/", {"ref": key}).status_code == 302
    client.force_login(staff_user)
    page = client.get("/dashboard/", {"ref": "#0ABCDEF0"})
    assert "no-store" in page["Cache-Control"]
    assert {card["item"].pk for card in page.context["cards"]} == {first.pk, last.pk, item.pk}
    assert page.context["latest_message"] == other.created_at.isoformat(timespec="microseconds")
    for code in (str(key), key.hex):
        exact = client.get("/dashboard/", {"ref": code})
        assert [card["item"] for card in exact.context["cards"]] == [item]
    for invalid in ("wrong@example.org", "abcdef", "zzzzzzzz", "<input>"):
        result = client.get("/dashboard/", {"ref": invalid})
        assert result.status_code == 200 and not result.context["cards"]
        assert invalid.encode() not in result.content


def test_whatsapp_reply_queue_only_new_opted_in_orders(client, staff_user, order):
    client.force_login(staff_user)
    order["mobile"] = "+919876543210"
    target = WebsiteRequest.objects.create(**order)
    for change in ({"status": "contacted"}, {"consent": False}, {"preferred_contact": "Email"}):
        WebsiteRequest.objects.create(**{**order, **change, "submission_key": uuid.uuid4()})
    ContactInquiry.objects.create(name="Other message")
    page = client.get("/dashboard/?view=whatsapp")
    assert [card["item"] for card in page.context["cards"]] == [target]
    assert page.context["page"].paginator.count == 1
    assert b"Reply on WhatsApp" in page.content
