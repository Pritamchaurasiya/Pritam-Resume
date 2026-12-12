"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  apiRequest,
  generateIdempotencyKey,
  type RemoteLeaderboardEntry,
  useApiBaseUrl,
} from "@/lib/api";

const SCORE_CHANGE_EVENT = "pritam-score-update";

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
 * Shared hook connecting any arcade game to Django's cached leaderboard API
 * while gracefully remaining silent in offline/static mode.
 */
export function useRemoteLeaderboard(gameId: "pi-rush" | "reaction" | "memory" | "orbit") {
  const apiBase = useApiBaseUrl();
  const [remoteTop, setRemoteTop] = useState<readonly RemoteLeaderboardEntry[]>([]);

  useEffect(() => {
    if (!apiBase) return;
    let active = true;
    void apiRequest<{ results: RemoteLeaderboardEntry[] }>(
      `/api/v1/games/${gameId}/leaderboard/?limit=5`,
      { timeoutMs: 2000 },
    ).then((res) => {
      if (active && res.ok && Array.isArray(res.data.results)) {
        setRemoteTop(res.data.results);
      }
    });
    return () => {
      active = false;
    };
  }, [apiBase, gameId]);

  const submitRemoteScore = useCallback(
    (score: number) => {
      if (!apiBase) return;
      const idempotencyKey = generateIdempotencyKey(gameId);
      void apiRequest<{ leaderboard: RemoteLeaderboardEntry[] }>("/api/v1/games/scores/", {
        method: "POST",
        timeoutMs: 2500,
        headers: { "X-Idempotency-Key": idempotencyKey },
        body: {
          game_id: gameId,
          player_alias: "Player",
          score,
          mode: "arcade",
          idempotency_key: idempotencyKey,
        },
      }).then((res) => {
        if (res.ok && Array.isArray(res.data.leaderboard)) {
          setRemoteTop(res.data.leaderboard);
        }
      });
    },
    [apiBase, gameId],
  );

  return { remoteTop, submitRemoteScore };
}
