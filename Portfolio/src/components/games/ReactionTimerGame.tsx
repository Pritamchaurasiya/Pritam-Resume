"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { updateHighScore, useBestScore, useRemoteLeaderboard } from "@/lib/scores";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";

type Phase = "idle" | "waiting" | "paused" | "ready" | "early" | "result";

const STORAGE_KEY = "pritam_game_best_reaction_ms";

export function ReactionTimerGame() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [lastMs, setLastMs] = useState<number | null>(null);
  const bestMs = useBestScore(STORAGE_KEY);
  const { remoteTop, submitRemoteScore } = useRemoteLeaderboard("reaction");
  const timerRef = useRef<number | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const readyAtRef = useRef<number>(0);
  const remainingRef = useRef<number>(0);
  const startedWaitAtRef = useRef<number>(0);
  const { playSound } = usePortfolioUI();

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const scheduleSignal = useCallback(
    (delayMs: number) => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      remainingRef.current = delayMs;
      startedWaitAtRef.current = performance.now();
      timerRef.current = window.setTimeout(() => {
        readyAtRef.current = performance.now();
        setPhase("ready");
        playSound("signal");
      }, delayMs);
    },
    [playSound],
  );

  const startRound = useCallback(() => {
    setLastMs(null);
    setPhase("waiting");
    const delay = 1200 + Math.floor(Math.random() * 2200);
    scheduleSignal(delay);
  }, [scheduleSignal]);

  const handleTrigger = useCallback(() => {
    if (phase === "idle" || phase === "early" || phase === "result") {
      startRound();
      return;
    }
    if (phase === "waiting") {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      playSound("close");
      setPhase("early");
      return;
    }
    if (phase === "ready") {
      const elapsed = Math.max(1, Math.round(performance.now() - readyAtRef.current));
      setLastMs(elapsed);
      updateHighScore(STORAGE_KEY, elapsed, "lower");
      if (elapsed >= 80) submitRemoteScore(elapsed);
      playSound("confirm");
      setPhase("result");
    }
  }, [phase, playSound, startRound, submitRemoteScore]);

  const togglePause = () => {
    if (phase === "waiting") {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      const elapsedWait = performance.now() - startedWaitAtRef.current;
      remainingRef.current = Math.max(300, remainingRef.current - elapsedWait);
      setPhase("paused");
    } else if (phase === "paused") {
      setPhase("waiting");
      scheduleSignal(remainingRef.current);
    }
  };

  const resetGame = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setLastMs(null);
    setPhase("idle");
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (target instanceof HTMLButtonElement && target !== triggerBtnRef.current) return;
      event.preventDefault();
      handleTrigger();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleTrigger]);

  const surfaceClass =
    phase === "ready"
      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
      : phase === "waiting"
        ? "border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--text)]"
        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)]";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 font-mono text-xs">
          <span>
            Last: <strong>{lastMs !== null ? `${lastMs} ms` : "—"}</strong>
          </span>
          <span>
            Best: <strong className="text-[var(--accent)]">{bestMs !== null ? `${bestMs} ms` : "—"}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {(phase === "waiting" || phase === "paused") && (
            <button
              type="button"
              onClick={togglePause}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
            >
              {phase === "paused" ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{phase === "paused" ? "Resume" : "Pause"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={resetGame}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <button
        ref={triggerBtnRef}
        type="button"
        onClick={handleTrigger}
        className={`flex min-h-56 w-full flex-col items-center justify-center rounded-2xl border p-6 text-center transition ${surfaceClass}`}
      >
        {phase === "idle" && (
          <>
            <span className="font-mono text-xs uppercase tracking-widest opacity-70">Ready</span>
            <span className="mt-2 text-2xl font-semibold">Tap or press Space to start</span>
          </>
        )}
        {phase === "waiting" && (
          <>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Wait for terracotta...</span>
            <span className="mt-2 text-xl font-semibold">Hold steady</span>
          </>
        )}
        {phase === "paused" && (
          <>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--text-secondary)]">Paused</span>
            <span className="mt-2 text-xl font-semibold">Use Resume to continue</span>
          </>
        )}
        {phase === "ready" && (
          <>
            <span className="font-mono text-xs uppercase tracking-widest">Signal</span>
            <span className="mt-2 text-3xl font-bold">TAP NOW!</span>
          </>
        )}
        {phase === "early" && (
          <>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Too soon</span>
            <span className="mt-2 text-xl font-semibold">Jumped before the signal — tap to retry</span>
          </>
        )}
        {phase === "result" && (
          <>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Measured</span>
            <span className="mt-2 text-3xl font-bold">{lastMs} ms</span>
            <span className="mt-2 text-xs text-[var(--text-secondary)]">Tap or press Space to run again</span>
          </>
        )}
      </button>

      {remoteTop.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
          <span className="text-[var(--accent)]">Global Fastest:</span>
          {remoteTop.slice(0, 3).map((row, idx) => (
            <span key={row.id} className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5">
              #{idx + 1} {row.score} ms
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
