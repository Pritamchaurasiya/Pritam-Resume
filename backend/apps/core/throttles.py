"""Dynamic scoped rate throttle reading live DRF settings cleanly."""

from __future__ import annotations

from rest_framework.settings import api_settings
from rest_framework.throttling import ScopedRateThrottle


class DynamicScopedRateThrottle(ScopedRateThrottle):
    """Respect runtime / test overrides to DEFAULT_THROTTLE_RATES."""

    def get_rate(self) -> str | None:
        rates = api_settings.DEFAULT_THROTTLE_RATES or {}
        if self.scope not in rates:
            msg = f"No default throttle rate set for '{self.scope}' scope"
            raise KeyError(msg)
        return rates[self.scope]
