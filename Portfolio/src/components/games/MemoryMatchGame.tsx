"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { updateHighScore, useBestScore, useRemoteLeaderboard } from "@/lib/scores";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";

interface Card {
  uid: number;
  symbol: string;
  label: string;
  matched: boolean;
}

const PAIRS: Array<{ symbol: string; label: string }> = [
  { symbol: "λ", label: "Lambda" },
  { symbol: "⌘", label: "Command" },
  { symbol: "◈", label: "Diamond" },
  { symbol: "∑", label: "Sigma" },
  { symbol: "∆", label: "Delta" },
  { symbol: "◎", label: "Target" },
];

const STORAGE_KEY = "pritam_game_best_memory_moves";

function buildDeck(): Card[] {
  const doubled = [...PAIRS, ...PAIRS].map((item, idx) => ({
    uid: idx,
    symbol: item.symbol,
    label: item.label,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j]!, doubled[i]!];
  }
  return doubled;
}

export function MemoryMatchGame() {
  const [cards, setCards] = useState<Card[]>(() => buildDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [paused, setPaused] = useState(false);
  const [locked, setLocked] = useState(false);
  const mismatchTimerRef = useRef<number | null>(null);
  const bestMoves = useBestScore(STORAGE_KEY);
  const { remoteTop, submitRemoteScore } = useRemoteLeaderboard("memory");
  const { playSound } = usePortfolioUI();

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current !== null) {
        window.clearTimeout(mismatchTimerRef.current);
      }
    };
  }, []);

  const allMatched = cards.every((c) => c.matched);

  const restart = useCallback(() => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    setCards(buildDeck());
    setFlipped([]);
    setMoves(0);
    setPaused(false);
    setLocked(false);
    playSound("tick");
  }, [playSound]);

  const handleFlip = (uid: number) => {
    if (paused || locked || allMatched) return;
    if (flipped.includes(uid)) return;
    const card = cards.find((c) => c.uid === uid);
    if (!card || card.matched) return;

    playSound("tick");
    const nextFlipped = [...flipped, uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const first = cards.find((c) => c.uid === nextFlipped[0]);
      const second = cards.find((c) => c.uid === nextFlipped[1]);

      if (first && second && first.symbol === second.symbol) {
        playSound("confirm");
        const updated = cards.map((c) =>
          c.uid === first.uid || c.uid === second.uid ? { ...c, matched: true } : c,
        );
        setCards(updated);
        setFlipped([]);

        if (updated.every((c) => c.matched)) {
          updateHighScore(STORAGE_KEY, nextMoves, "lower");
          submitRemoteScore(nextMoves);
        }
      } else {
        setLocked(true);
        mismatchTimerRef.current = window.setTimeout(() => {
          mismatchTimerRef.current = null;
          setFlipped([]);
          setLocked(false);
        }, 650);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 font-mono text-xs">
          <span>
            Moves: <strong>{moves}</strong>
          </span>
          <span>
            Best: <strong className="text-[var(--accent)]">{bestMoves !== null ? `${bestMoves} moves` : "—"}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            disabled={allMatched}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] disabled:opacity-50"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{paused ? "Resume" : "Pause"}</span>
          </button>
          <button
            type="button"
            onClick={restart}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {allMatched && (
        <div role="status" className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 text-sm font-medium text-[var(--text)]">
          Completed in <strong>{moves}</strong> moves! Tap Restart to play again.
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {cards.map((card) => {
          const isOpen = card.matched || flipped.includes(card.uid);
          return (
            <button
              key={card.uid}
              type="button"
              disabled={paused || card.matched}
              onClick={() => handleFlip(card.uid)}
              aria-label={isOpen ? `${card.label} card` : "Hidden card"}
              aria-pressed={isOpen}
              className={`flex aspect-[4/3] items-center justify-center rounded-xl border text-2xl font-semibold transition ${
                card.matched
                  ? "border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]"
                  : isOpen
                    ? "border-[var(--text)] bg-[var(--surface)] text-[var(--text)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)]"
              }`}
            >
              {paused ? "·" : isOpen ? card.symbol : "?"}
            </button>
          );
        })}
      </div>

      {remoteTop.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
          <span className="text-[var(--accent)]">Global Fewest Moves:</span>
          {remoteTop.slice(0, 3).map((row, idx) => (
            <span key={row.id} className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5">
              #{idx + 1} {row.score} moves
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
