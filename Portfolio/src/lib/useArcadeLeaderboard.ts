"use client";

import { useEffect, useState } from "react";
import { type RemoteLeaderboardEntry, toWebSocketUrl } from "@/lib/api";
import {
  LEADERBOARD_UPDATE_EVENT,
  type LeaderboardUpdateDetail,
} from "@/lib/scores";

export type LeaderboardLiveStatus = "idle" | "rest" | "live";

interface LeaderboardWsMessage {
  readonly type?: string;
  readonly leaderboard?: unknown;
}

const MAX_RECONNECT_ATTEMPTS = 3;

export function useArcadeLeaderboard(apiBase: string, gameId: string, limit = 5) {
  const [entries, setEntries] = useState<readonly RemoteLeaderboardEntry[]>([]);
  const [liveStatus, setLiveStatus] = useState<LeaderboardLiveStatus>("idle");

  useEffect(() => {
    const cleanBase = apiBase.replace(/\/+$/, "");
    if (!cleanBase) return;
    let active = true;
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let attempts = 0;

    const controller = new AbortController();
    const fetchTimer = window.setTimeout(() => controller.abort(), 2500);
    void fetch(`${cleanBase}/api/v1/games/${gameId}/leaderboard/?limit=${limit}`, {
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as { results?: RemoteLeaderboardEntry[] };
      })
      .then((data) => {
        if (!active || !data || !Array.isArray(data.results)) return;
        setEntries(data.results);
        setLiveStatus((prev) => (prev === "live" ? prev : "rest"));
      })
      .catch(() => {
        // Offline or blocked API: keep local fallback cleanly.
      })
      .finally(() => {
        window.clearTimeout(fetchTimer);
      });

    const wsUrl = toWebSocketUrl(cleanBase, `/ws/arcade/${gameId}/`);
    if (wsUrl && typeof WebSocket !== "undefined") {
      const connect = () => {
        if (!active) return;
        try {
          ws = new WebSocket(wsUrl);
        } catch {
          return;
        }

        ws.onopen = () => {
          if (!active) return;
          attempts = 0;
          setLiveStatus("live");
        };

        ws.onmessage = (event) => {
          if (!active || typeof event.data !== "string") return;
          try {
            const payload = JSON.parse(event.data) as LeaderboardWsMessage;
            if (
              (payload.type === "leaderboard_snapshot" ||
                payload.type === "leaderboard_update") &&
              Array.isArray(payload.leaderboard)
            ) {
              setEntries(payload.leaderboard.slice(0, limit) as RemoteLeaderboardEntry[]);
              setLiveStatus("live");
            }
          } catch {
            // Ignore malformed push frames safely.
          }
        };

        ws.onclose = () => {
          if (!active) return;
          setLiveStatus((prev) => (prev === "live" ? "rest" : prev));
          if (attempts >= MAX_RECONNECT_ATTEMPTS) return;
          const delayMs = 1000 * 2 ** attempts;
          attempts += 1;
          reconnectTimer = window.setTimeout(connect, delayMs);
        };

        ws.onerror = () => {
          ws?.close();
        };
      };

      connect();
    }

    const onLocalUpdate = (event: Event) => {
      const detail = (event as CustomEvent<LeaderboardUpdateDetail>).detail;
      if (!active || !detail || detail.gameId !== gameId) return;
      if (Array.isArray(detail.leaderboard)) {
        setEntries(detail.leaderboard.slice(0, limit));
        setLiveStatus((prev) => (prev === "live" ? prev : "rest"));
      }
    };
    window.addEventListener(LEADERBOARD_UPDATE_EVENT, onLocalUpdate);

    return () => {
      active = false;
      window.removeEventListener(LEADERBOARD_UPDATE_EVENT, onLocalUpdate);
      window.clearTimeout(fetchTimer);
      controller.abort();
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      if (ws) {
        ws.onclose = null;
        ws.close();
      }
    };
  }, [apiBase, gameId, limit]);

  return { entries, setEntries, liveStatus };
}
