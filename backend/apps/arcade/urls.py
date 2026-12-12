from django.urls import path

from .views import DailySeedView, GameLeaderboardView, GameScoreSubmitView

urlpatterns = [
    path("games/daily-seed/", DailySeedView.as_view(), name="games-daily-seed"),
    path("games/scores/", GameScoreSubmitView.as_view(), name="games-score-submit"),
    path("games/<slug:game_id>/leaderboard/", GameLeaderboardView.as_view(), name="games-leaderboard"),
]
