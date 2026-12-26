"use client";

import { useApiBaseUrl } from "@/lib/api";
import { useArcadeLeaderboard } from "@/lib/useArcadeLeaderboard";
import type { GameMetadata } from "@/types/portfolio";

function formatScore(gameId: GameMetadata["id"], score: number): string {
  if (gameId === "reaction") return `${score} ms`;
  if (gameId === "memory") return `${score} moves`;
  return `${score} pts`;
}

export function LiveLeaderboardPanel({
  gameId,
  title,
}: {
  gameId: GameMetadata["id"];
  title: string;
}) {
  const apiBase = useApiBaseUrl();
  const { entries, liveStatus } = useArcadeLeaderboard(apiBase, gameId, 5);

  if (!apiBase || entries.length === 0) return null;

  return (
    <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Global {title} Leaderboard
        </p>
        <span
          aria-live="polite"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--text-secondary)]"
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${
              liveStatus === "live"
                ? "bg-emerald-600 motion-safe:animate-pulse"
                : "bg-[var(--text-secondary)]"
            }`}
          />
          {liveStatus === "live" ? "Live WS" : "Synced"}
        </span>
      </div>
      <ol className="mt-2.5 grid gap-1.5 text-sm">
        {entries.map((item, idx) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--text-secondary)]"
          >
            <span>
              #{idx + 1} ·{" "}
              <strong className="text-[var(--text)]">
                {formatScore(gameId, item.score)}
              </strong>{" "}
              · {item.player_alias}
            </span>
            <span>
              {item.mode}
              {item.accuracy !== null ? ` · ${Math.round(item.accuracy)}% acc` : ""}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
