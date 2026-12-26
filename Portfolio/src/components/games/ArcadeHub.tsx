"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import * as m from "motion/react-m";
import { useMotionPreference } from "@/components/motion/useMotionPreference";
import { portfolio } from "@/data/portfolio";
import { LiveLeaderboardPanel } from "@/components/games/LiveLeaderboardPanel";
import type { GameMetadata } from "@/types/portfolio";

const PiRushGame = dynamic(
  () => import("@/components/games/PiRushGame").then((m) => m.PiRushGame),
  { ssr: false, loading: () => <GameSkeleton label="Loading Pi Rush..." /> },
);

const ReactionTimerGame = dynamic(
  () => import("@/components/games/ReactionTimerGame").then((m) => m.ReactionTimerGame),
  { ssr: false, loading: () => <GameSkeleton label="Loading Reaction Timer..." /> },
);

const MemoryMatchGame = dynamic(
  () => import("@/components/games/MemoryMatchGame").then((m) => m.MemoryMatchGame),
  { ssr: false, loading: () => <GameSkeleton label="Loading Memory Match..." /> },
);

const OrbitDodgeGame = dynamic(
  () => import("@/components/games/OrbitDodgeGame").then((m) => m.OrbitDodgeGame),
  { ssr: false, loading: () => <GameSkeleton label="Loading Orbit Dodge..." /> },
);

function GameSkeleton({ label }: { label: string }) {
  return (
    <div className="flex min-h-56 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg)] font-mono text-xs text-[var(--text-secondary)]">
      {label}
    </div>
  );
}

export function ArcadeHub() {
  const [activeId, setActiveId] = useState<GameMetadata["id"]>("pi-rush");
  const reduceMotion = useMotionPreference();
  const activeGame = portfolio.games.find((g) => g.id === activeId) ?? portfolio.games[0]!;

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="tablist" aria-label="Mini-games">
        {portfolio.games.map((game) => {
          const selected = game.id === activeId;
          return (
            <button
              key={game.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(game.id)}
              className={`editorial-card relative overflow-hidden p-5 text-left transition ${
                selected
                  ? "border-[var(--accent)]"
                  : "hover:border-[var(--text-secondary)]"
              }`}
            >
              {selected && (
                <m.span
                  layoutId={reduceMotion ? undefined : "arcade-tab-pill"}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 34 }
                  }
                  className="absolute inset-0 bg-[var(--accent-soft)]"
                  aria-hidden="true"
                />
              )}
              <div className="relative z-10">
                <span className="font-mono text-xs text-[var(--accent)]">{game.number}</span>
                <h2 className="mt-1 text-lg font-semibold text-[var(--text)]">{game.title}</h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{game.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      <section aria-label={activeGame.title} className="editorial-card p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
          <div>
            <p className="section-eyebrow">
              {activeGame.number} · {activeGame.subtitle}
            </p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight">{activeGame.title}</h3>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{activeGame.description}</p>
          </div>
          <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
            Controls: {activeGame.controls}
          </span>
        </div>

        {activeId === "pi-rush" && <PiRushGame />}
        {activeId === "reaction" && <ReactionTimerGame />}
        {activeId === "memory" && <MemoryMatchGame />}
        {activeId === "orbit" && <OrbitDodgeGame />}
        {activeId !== "pi-rush" && (
          <LiveLeaderboardPanel gameId={activeId} title={activeGame.title} />
        )}
      </section>
    </div>
  );
}
