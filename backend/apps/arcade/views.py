"""Views for daily challenge seed, cached leaderboards, and idempotent score submission."""

from __future__ import annotations

import logging

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import IntegrityError
from django.utils import timezone
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.cache import get_or_set_versioned
from apps.core.privacy import hash_visitor

from .models import GameScore
from .serializers import (
    LOWER_IS_BETTER_GAMES,
    GameScoreCreateSerializer,
    GameScoreOutputSerializer,
    compute_pi_rush_rank,
)

logger = logging.getLogger(__name__)


def _get_leaderboard_rows(game_id: str, mode: str = "all", limit: int = 10) -> list[dict]:
    limit = max(1, min(limit, 50))
    order_field = "score" if game_id in LOWER_IS_BETTER_GAMES else "-score"
    today = timezone.localdate()

    def _fetch() -> list[dict]:
        qs = GameScore.objects.filter(game_id=game_id)
        if mode == GameScore.Mode.DAILY:
            qs = qs.filter(mode=GameScore.Mode.DAILY, seed_date=today)
        elif mode == GameScore.Mode.ARCADE:
            qs = qs.filter(mode=GameScore.Mode.ARCADE)
        entries = list(qs.order_by(order_field, "created_at")[:limit])
        return [dict(row) for row in GameScoreOutputSerializer(entries, many=True).data]

    return get_or_set_versioned("arcade", f"lb:{game_id}:{mode}:{limit}:{today.isoformat()}", _fetch, timeout=120)


def _broadcast_leaderboard_update(game_id: str, top_rows: list[dict]) -> None:
    """Safely push updated top-5 leaderboard rows to WebSocket group subscribers."""
    try:
        channel_layer = get_channel_layer()
        if channel_layer is not None:
            async_to_sync(channel_layer.group_send)(
                f"arcade_{game_id}",
                {
                    "type": "leaderboard_update",
                    "game_id": game_id,
                    "leaderboard": top_rows,
                },
            )
    except Exception:
        logger.warning("Failed to broadcast leaderboard update for %s", game_id, exc_info=True)


class DailySeedView(APIView):
    """Return today's deterministic daily challenge seed and top daily Pi Rush scores."""

    throttle_scope = "anon"

    @extend_schema(summary="Get today's deterministic Pi Rush daily challenge seed", responses={200: OpenApiTypes.OBJECT})
    def get(self, request: Request) -> Response:
        today = timezone.localdate()
        seed_number = int(today.strftime("%Y%m%d"))
        top_daily = _get_leaderboard_rows(GameScore.GameId.PI_RUSH, mode=GameScore.Mode.DAILY, limit=5)
        return Response(
            {
                "date": today.isoformat(),
                "seed": seed_number,
                "seedLabel": f"Seed #{seed_number}",
                "leaderboard": top_daily,
            }
        )


class GameLeaderboardView(APIView):
    """Return cached top scores for a specific arcade game."""

    throttle_scope = "anon"

    @extend_schema(
        summary="Get leaderboard for a specific game",
        responses={200: OpenApiTypes.OBJECT},
        parameters=[
            OpenApiParameter(name="mode", type=str, required=False),
            OpenApiParameter(name="limit", type=int, required=False),
        ],
    )
    def get(self, request: Request, game_id: str) -> Response:
        valid_ids = {choice for choice, _ in GameScore.GameId.choices}
        if game_id not in valid_ids:
            raise NotFound(detail=f"Unknown game '{game_id}'.")

        mode = request.query_params.get("mode", "all")
        try:
            limit = int(request.query_params.get("limit", 10))
        except ValueError:
            limit = 10

        rows = _get_leaderboard_rows(game_id, mode=mode, limit=limit)
        return Response(
            {
                "game_id": game_id,
                "better_direction": "lower" if game_id in LOWER_IS_BETTER_GAMES else "higher",
                "mode": mode,
                "count": len(rows),
                "results": rows,
            }
        )


class GameScoreSubmitView(APIView):
    """Submit an arcade game score with idempotency and server-side bounds validation."""

    throttle_scope = "scores"
    serializer_class = GameScoreCreateSerializer

    @extend_schema(
        request=GameScoreCreateSerializer,
        responses={200: OpenApiTypes.OBJECT, 201: OpenApiTypes.OBJECT},
        summary="Submit a verified game score",
    )
    def post(self, request: Request) -> Response:
        serializer = GameScoreCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)

        idempotency_key = data.get("idempotency_key") or request.META.get("HTTP_X_IDEMPOTENCY_KEY") or None
        if idempotency_key:
            data["idempotency_key"] = str(idempotency_key)[:128]
            existing = GameScore.objects.filter(idempotency_key=data["idempotency_key"]).first()
            if existing is not None:
                return Response(
                    {
                        "duplicate": True,
                        "entry": GameScoreOutputSerializer(existing).data,
                        "leaderboard": _get_leaderboard_rows(existing.game_id, mode="all", limit=5),
                    },
                    status=status.HTTP_200_OK,
                )

        game_id = data["game_id"]
        score = data["score"]
        rank_label = compute_pi_rush_rank(score) if game_id == GameScore.GameId.PI_RUSH else ""
        data["rank_label"] = rank_label
        data["visitor_hash"] = hash_visitor(request, rotate_daily=True)

        try:
            entry = GameScore.objects.create(**data)
        except IntegrityError:
            existing = GameScore.objects.filter(idempotency_key=data.get("idempotency_key")).first()
            if existing is not None:
                return Response(
                    {
                        "duplicate": True,
                        "entry": GameScoreOutputSerializer(existing).data,
                        "leaderboard": _get_leaderboard_rows(existing.game_id, mode="all", limit=5),
                    },
                    status=status.HTTP_200_OK,
                )
            raise

        # Compute player's current rank among all scores for this game
        if game_id in LOWER_IS_BETTER_GAMES:
            better_count = GameScore.objects.filter(game_id=game_id, score__lt=entry.score).count()
        else:
            better_count = GameScore.objects.filter(game_id=game_id, score__gt=entry.score).count()

        top_rows = _get_leaderboard_rows(game_id, mode="all", limit=5)
        _broadcast_leaderboard_update(game_id, top_rows)

        return Response(
            {
                "duplicate": False,
                "position": better_count + 1,
                "entry": GameScoreOutputSerializer(entry).data,
                "leaderboard": top_rows,
            },
            status=status.HTTP_201_CREATED,
        )
