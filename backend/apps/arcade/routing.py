"""WebSocket URL routing for live arcade leaderboards."""

from __future__ import annotations

from django.urls import re_path

from .consumers import ArcadeLeaderboardConsumer

websocket_urlpatterns = [
    re_path(r"^ws/arcade/(?P<game_id>[a-z-]+)/$", ArcadeLeaderboardConsumer.as_asgi()),
]
