"use client";

import { useState } from "react";
import { useApiBaseUrl } from "@/lib/api";
import { readArcadeAlias, writeArcadeAlias } from "@/lib/scores";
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
  const [alias, setAlias] = useState<string>(() => readArcadeAlias());

  if (!apiBase) return null;

  return (
    <div className="mt-6 space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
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

        <label className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
          <span>Alias</span>
          <input
            type="text"
            maxLength={32}
            value={alias}
            onChange={(e) => {
              const next = e.target.value;
              setAlias(next);
              writeArcadeAlias(next);
            }}
            placeholder="Player"
            aria-label="Global leaderboard player alias"
            className="h-9 w-36 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-xs text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>
      </div>

      {entries.length > 0 ? (
        <ol className="grid gap-1.5 text-sm">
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
      ) : (
        <p className="font-mono text-xs text-[var(--text-secondary)]">
          No global runs yet — finish a round to claim #1.
        </p>
      )}
    </div>
  );
}
