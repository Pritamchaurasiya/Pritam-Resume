"""Serializers and server-side plausibility checks for arcade score submissions."""

from __future__ import annotations

from django.utils.html import strip_tags
from rest_framework import serializers

from .models import GameScore

LOWER_IS_BETTER_GAMES = {GameScore.GameId.REACTION, GameScore.GameId.MEMORY}


def compute_pi_rush_rank(score: int) -> str:
    if score >= 1200:
        return "Pi Legend"
    if score >= 700:
        return "Master"
    if score >= 350:
        return "Pro"
    return "Rookie"


class GameScoreCreateSerializer(serializers.Serializer):
    game_id = serializers.ChoiceField(choices=GameScore.GameId.choices)
    player_alias = serializers.CharField(required=False, allow_blank=True, max_length=32, default="Anonymous")
    score = serializers.IntegerField(min_value=0)
    accuracy = serializers.FloatField(required=False, allow_null=True, min_value=0.0, max_value=100.0)
    avg_reaction_ms = serializers.IntegerField(required=False, allow_null=True, min_value=0, max_value=60000)
    mode = serializers.ChoiceField(choices=GameScore.Mode.choices, default=GameScore.Mode.ARCADE)
    idempotency_key = serializers.CharField(required=False, allow_blank=True, max_length=128)

    def validate_player_alias(self, value: str) -> str:
        cleaned = strip_tags(value).strip()
        return cleaned[:32] or "Anonymous"

    def validate_idempotency_key(self, value: str) -> str | None:
        cleaned = value.strip()
        return cleaned or None

    def validate(self, attrs: dict) -> dict:
        game_id = attrs["game_id"]
        score = attrs["score"]

        if game_id == GameScore.GameId.REACTION and (score < 80 or score > 30000):
            raise serializers.ValidationError({"score": "Reaction time must be between 80 ms and 30000 ms."})
        if game_id == GameScore.GameId.MEMORY and (score < 6 or score > 500):
            raise serializers.ValidationError({"score": "Memory Match moves must be between 6 and 500."})
        if game_id == GameScore.GameId.PI_RUSH and score > 25000:
            raise serializers.ValidationError({"score": "Score exceeds plausible 60-second Pi Rush bounds."})
        if game_id == GameScore.GameId.ORBIT and score > 100000:
            raise serializers.ValidationError({"score": "Score exceeds Orbit Dodge bounds."})
        return attrs


class GameScoreOutputSerializer(serializers.ModelSerializer):
    class Meta:
        model = GameScore
        fields = [
            "id",
            "game_id",
            "player_alias",
            "score",
            "accuracy",
            "avg_reaction_ms",
            "rank_label",
            "mode",
            "seed_date",
            "created_at",
        ]
