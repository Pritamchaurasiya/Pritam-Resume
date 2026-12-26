import pytest

from apps.resume_profile.services import get_portfolio_payload, get_resume_payload


@pytest.mark.django_db
def test_profile_query_budget(seeded_db, django_assert_num_queries):
    with django_assert_num_queries(5):
        resume = get_resume_payload()
    with django_assert_num_queries(13):
        portfolio = get_portfolio_payload()
    assert resume["seeded"] and resume["projects"]
    assert all(portfolio[key] == value for key, value in resume.items())
    with django_assert_num_queries(0):
        assert resume == get_resume_payload()
        assert portfolio == get_portfolio_payload()


@pytest.mark.django_db
def test_empty_portfolio_does_not_refetch_profile(django_assert_num_queries):
    with django_assert_num_queries(1):
        assert get_portfolio_payload()["seeded"] is False
