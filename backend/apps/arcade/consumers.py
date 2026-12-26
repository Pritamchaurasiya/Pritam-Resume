"""Async WebSocket consumer for real-time arcade leaderboard updates."""

from __future__ import annotations

from typing import Any

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer

from .models import GameScore
from .views import _get_leaderboard_rows


class ArcadeLeaderboardConsumer(AsyncJsonWebsocketConsumer):
    """Stream initial top-5 leaderboard snapshot and live updates per game."""

    game_id: str = ""
    group_name: str = ""

    async def connect(self) -> None:
        game_id = self.scope.get("url_route", {}).get("kwargs", {}).get("game_id", "")
        if game_id not in GameScore.GameId.values:
            await self.close(code=4004)
            return

        self.game_id = game_id
        self.group_name = f"arcade_{game_id}"
        if self.channel_layer is not None:
            await self.channel_layer.group_add(self.group_name, self.channel_name)

        await self.accept()
        top_rows = await self._fetch_top_five(game_id)
        await self.send_json(
            {
                "type": "leaderboard_snapshot",
                "game_id": game_id,
                "leaderboard": top_rows,
            }
        )

    async def disconnect(self, close_code: int) -> None:
        if self.group_name and self.channel_layer is not None:
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def leaderboard_update(self, event: dict[str, Any]) -> None:
        await self.send_json(
            {
                "type": "leaderboard_update",
                "game_id": event.get("game_id", self.game_id),
                "leaderboard": event.get("leaderboard", []),
            }
        )

    @database_sync_to_async
    def _fetch_top_five(self, game_id: str) -> list[dict[str, Any]]:
        return _get_leaderboard_rows(game_id, mode="all", limit=5)
