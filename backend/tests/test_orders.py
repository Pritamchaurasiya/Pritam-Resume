import uuid

import pytest

from apps.inquiries.models import WebsiteRequest

path = "/api/v1/website-requests/"


@pytest.fixture
def brief():
    return dict(name="Sample Client", email="demo@example.com", mobile="9876543210",
                site_type="Store", pages="6–10", features=["Cart"], assets="Need help",
                preferred_contact="Phone", budget_inr=35000, deadline=None,
                requirements="A bilingual store with checkout", consent=True,
                submission_key=str(uuid.uuid4()))


@pytest.mark.django_db
def test_private_intake(api_client, brief):
    first = api_client.post(path, {**brief, "status": "complete", "private_notes": "bad"}, format="json")
    assert first.status_code == 201
    row = WebsiteRequest.objects.get()
    assert row.mobile == "+919876543210" and row.status == "new" and not row.private_notes
    assert first.json() == {"reference": str(row.pk)}
    assert api_client.post(path, brief, format="json").json() == first.json()
    assert api_client.post(path, {**brief, "name": "Changed"}, format="json").status_code == 409
    assert WebsiteRequest.objects.count() == 1
    assert api_client.get(path).status_code == 405


@pytest.mark.django_db
@pytest.mark.parametrize("change", [{"name": " "}, {"mobile": "12"}, {"email": "bad"}, {"consent": False},
                                     {"deadline": "2001-01-01"}, {"budget_inr": -1}, {"trap": "spam"},
                                     {"requirements": "small"}, {"reference_url": "ftp://example.org"}])
def test_invalid_brief(api_client, brief, change):
    assert api_client.post(path, {**brief, **change}, format="json").status_code == 400
    assert not WebsiteRequest.objects.exists()
