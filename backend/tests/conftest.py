from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.management import call_command
from rest_framework.test import APIClient


@pytest.fixture(autouse=True)
def _clear_cache_each_test():
    cache.clear()
    yield
    cache.clear()


@pytest.fixture
def api_client() -> APIClient:
    return APIClient()


@pytest.fixture
def seeded_db(db):
    call_command("seed_portfolio")
    call_command("sync_blog_posts")


@pytest.fixture
def staff_user(db):
    User = get_user_model()
    return User.objects.create_superuser(
        username="pritam_admin",
        email="pritamgamingxyz@gmail.com",
        password="StrongPassword!2026",
    )
