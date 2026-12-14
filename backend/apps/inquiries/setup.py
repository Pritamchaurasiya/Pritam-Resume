"""Redeem an owner-only invitation. No public registration or password reset."""

import hashlib

from django.conf import settings
from django.contrib.auth import get_user_model, login
from django.contrib.auth.forms import SetPasswordForm
from django.contrib.auth.models import Permission
from django.db import transaction
from django.db.models import Q
from django.shortcuts import redirect, render
from django.urls import reverse
from django.utils import timezone
from django.views.decorators.cache import never_cache
from django.views.decorators.debug import sensitive_post_parameters
from django.views.decorators.http import require_http_methods

from .dashboard import INBOX_PERMISSIONS
from .models import InboxInvite


@sensitive_post_parameters()
@never_cache
@require_http_methods(["GET", "POST"])
def setup_inbox(request):
    owner = settings.NOTIFY_EMAIL
    users = get_user_model()
    account = users(username=owner, email=owner)
    form = SetPasswordForm(account)
    if request.method == "POST":
        raw = request.POST.get("invite", "")
        digest = hashlib.sha256(raw.encode()).hexdigest()
        with transaction.atomic():
            invite = (
                InboxInvite.objects.select_for_update()
                .filter(pk=digest, expires_at__gt=timezone.now())
                .first()
            )
            if (
                not invite
                or users.objects.filter(Q(username__iexact=owner) | Q(email__iexact=owner)).exists()
            ):
                return render(request, "ops/setup.html", {"invalid": True}, status=400)

            form = SetPasswordForm(account, request.POST)
            if form.is_valid():
                permissions = Permission.objects.filter(
                    content_type__app_label="inquiries",
                    codename__in=[perm.split(".")[1] for perm in INBOX_PERMISSIONS],
                )
                if permissions.count() != len(INBOX_PERMISSIONS):
                    return render(request, "ops/setup.html", {"invalid": True}, status=503)
                form.save()
                account.user_permissions.set(permissions)
                invite.delete()
                login(request, account, backend="django.contrib.auth.backends.ModelBackend")
                return redirect(reverse("client-inbox") + "#inbox")

    return render(request, "ops/setup.html", {"form": form})
