"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  apiRequest,
  generateIdempotencyKey,
  type RemoteLeaderboardEntry,
  useApiBaseUrl,
} from "@/lib/api";

const SCORE_CHANGE_EVENT = "pritam-score-update";
export const ARCADE_ALIAS_KEY = "pritam_arcade_alias";
export const LEADERBOARD_UPDATE_EVENT = "pritam-leaderboard-update";

export type ArcadeGameId = "pi-rush" | "reaction" | "memory" | "orbit";

export interface LeaderboardUpdateDetail {
  readonly gameId: ArcadeGameId;
  readonly leaderboard: readonly RemoteLeaderboardEntry[];
}

export function readArcadeAlias(): string {
  if (typeof window === "undefined") return "Player";
  try {
    const raw = window.localStorage.getItem(ARCADE_ALIAS_KEY);
    const cleaned = (raw ?? "").trim().slice(0, 32);
    return cleaned || "Player";
  } catch {
    return "Player";
  }
}

export function writeArcadeAlias(alias: string): string {
  const cleaned = alias.trim().slice(0, 32) || "Player";
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ARCADE_ALIAS_KEY, cleaned);
    } catch {
      // Ignore storage failures.
    }
  }
  return cleaned;
}

export function dispatchLeaderboardUpdate(
  gameId: ArcadeGameId,
  leaderboard: readonly RemoteLeaderboardEntry[],
): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<LeaderboardUpdateDetail>(LEADERBOARD_UPDATE_EVENT, {
      detail: { gameId, leaderboard },
    }),
  );
}

export function readHighScore(key: string): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function updateHighScore(
  key: string,
  score: number,
  direction: "lower" | "higher",
): number {
  const current = readHighScore(key);
  const improved =
    current === null ||
    (direction === "lower" ? score < current : score > current);

  const nextBest = improved ? score : current;
  if (improved && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(key, String(score));
      window.dispatchEvent(new Event(SCORE_CHANGE_EVENT));
    } catch {
      // Ignore storage failures.
    }
  }
  return nextBest;
}

export function useBestScore(key: string): number | null {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      window.addEventListener(SCORE_CHANGE_EVENT, onStoreChange);
      window.addEventListener("storage", onStoreChange);
      return () => {
        window.removeEventListener(SCORE_CHANGE_EVENT, onStoreChange);
        window.removeEventListener("storage", onStoreChange);
      };
    },
    () => readHighScore(key),
    () => null,
  );
}

/**
 * Shared score-submission hook wired to Django's idempotent score endpoint.
 * Broadcasts returned top-5 rows locally so LiveLeaderboardPanel updates
 * immediately even if WebSockets are temporarily unavailable.
 */
export function useRemoteScoreSubmit(gameId: ArcadeGameId) {
  const apiBase = useApiBaseUrl();

  const submitRemoteScore = useCallback(
    (score: number, aliasOverride?: string) => {
      if (!apiBase) return;
      const idempotencyKey = generateIdempotencyKey(gameId);
      const cleanAlias = (aliasOverride ?? readArcadeAlias()).trim().slice(0, 32) || "Player";
      void apiRequest<{ leaderboard: RemoteLeaderboardEntry[] }>("/api/v1/games/scores/", {
        method: "POST",
        timeoutMs: 2500,
        headers: { "X-Idempotency-Key": idempotencyKey },
        body: {
          game_id: gameId,
          player_alias: cleanAlias,
          score,
          mode: "arcade",
          idempotency_key: idempotencyKey,
        },
      }).then((res) => {
        if (res.ok && Array.isArray(res.data.leaderboard)) {
          dispatchLeaderboardUpdate(gameId, res.data.leaderboard);
        }
      });
    },
    [apiBase, gameId],
  );

  return { submitRemoteScore };
}
