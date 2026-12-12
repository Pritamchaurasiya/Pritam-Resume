from django.contrib import admin

from .models import GameScore


@admin.register(GameScore)
class GameScoreAdmin(admin.ModelAdmin):
    list_display = ("game_id", "player_alias", "score", "rank_label", "mode", "seed_date", "created_at")
    list_filter = ("game_id", "mode", "seed_date")
    search_fields = ("player_alias", "idempotency_key")
    readonly_fields = ("id", "visitor_hash", "created_at")
