"""Models for 4-game arcade leaderboards and daily challenges."""

from __future__ import annotations

import uuid

from django.db import models
from django.utils import timezone


class GameScore(models.Model):
    class GameId(models.TextChoices):
        PI_RUSH = "pi-rush", "Pi Rush"
        REACTION = "reaction", "Reaction Timer"
        MEMORY = "memory", "Memory Match"
        ORBIT = "orbit", "Orbit Dodge"

    class Mode(models.TextChoices):
        ARCADE = "arcade", "Arcade"
        DAILY = "daily", "Daily Challenge"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    game_id = models.CharField(max_length=24, choices=GameId.choices, db_index=True)
    player_alias = models.CharField(max_length=32, default="Anonymous")
    score = models.PositiveIntegerField(db_index=True)
    accuracy = models.FloatField(null=True, blank=True)
    avg_reaction_ms = models.PositiveIntegerField(null=True, blank=True)
    rank_label = models.CharField(max_length=32, blank=True)
    mode = models.CharField(max_length=16, choices=Mode.choices, default=Mode.ARCADE, db_index=True)
    seed_date = models.DateField(default=timezone.localdate, db_index=True)
    idempotency_key = models.CharField(max_length=128, unique=True, null=True, blank=True)
    visitor_hash = models.CharField(max_length=64, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=["game_id", "-score", "created_at"]),
            models.Index(fields=["game_id", "score", "created_at"]),
            models.Index(fields=["game_id", "mode", "seed_date", "-score"]),
        ]

    def __str__(self) -> str:
        return f"{self.game_id}: {self.score} ({self.player_alias})"
