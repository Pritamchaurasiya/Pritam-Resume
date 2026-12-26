"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Flame, Pause, Play, RotateCcw, Trophy, Zap } from "lucide-react";
import { readArcadeAlias, updateHighScore, useBestScore, writeArcadeAlias } from "@/lib/scores";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import {
  apiRequest,
  generateIdempotencyKey,
  type RemoteLeaderboardEntry,
  useApiBaseUrl,
} from "@/lib/api";
import { useArcadeLeaderboard } from "@/lib/useArcadeLeaderboard";

type RushPhase = "start" | "playing" | "end";
type ColorToken = "Red" | "Blue" | "Green" | "Yellow" | "Purple" | "Orange";

interface MathQuestion {
  readonly a: number;
  readonly b: number;
  readonly op: "+" | "-" | "×";
  readonly answer: number;
  readonly options: readonly number[];
}

interface PiRushEntry {
  readonly id: string;
  readonly score: number;
  readonly accuracy: number;
  readonly avgReaction: number;
  readonly rank: string;
  readonly mode: "Daily" | "Arcade";
  readonly at: string;
}

const STORAGE_KEY = "pritam_game_best_pi_rush_score";
const HISTORY_KEY = "pritam_pi_rush_leaderboard_v1";
const HISTORY_EVENT = "pritam-pi-rush-history";
const TOTAL_SECONDS = 60;

const COLOR_TOKENS: readonly ColorToken[] = [
  "Red",
  "Blue",
  "Green",
  "Yellow",
  "Purple",
  "Orange",
];

const COLOR_SWATCHES: Record<ColorToken, { bg: string; text: string }> = {
  Red: { bg: "#D94E34", text: "#FFFFFF" },
  Blue: { bg: "#1D4ED8", text: "#FFFFFF" },
  Green: { bg: "#15803D", text: "#FFFFFF" },
  Yellow: { bg: "#CA8A04", text: "#141311" },
  Purple: { bg: "#7E22CE", text: "#FFFFFF" },
  Orange: { bg: "#C2410C", text: "#FFFFFF" },
};

export function getPiRushRank(score: number): string {
  if (score >= 1200) return "Pi Legend";
  if (score >= 700) return "Master";
  if (score >= 350) return "Pro";
  return "Rookie";
}

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getDailySeedNumber(): number {
  const now = new Date();
  const yyyymmdd =
    now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  return yyyymmdd;
}

function getDailySeedLabel(): string {
  const seed = getDailySeedNumber();
  return `Seed #${seed}`;
}

function generateMathQuestion(rng: () => number): MathQuestion {
  const ops: readonly ("+" | "-" | "×")[] = ["+", "-", "×"];
  const op = ops[Math.floor(rng() * ops.length)] ?? "+";
  const a = 4 + Math.floor(rng() * 14);
  const b = 2 + Math.floor(rng() * 9);
  const answer = op === "+" ? a + b : op === "-" ? a - b : a * b;
  const set = new Set<number>([answer]);
  while (set.size < 4) {
    set.add(answer + Math.floor(rng() * 11) - 5);
  }
  const options = [...set].sort(() => rng() - 0.5);
  return { a, b, op, answer, options };
}

function generateColorSequence(rng: () => number): {
  sequence: ColorToken[];
  choices: ColorToken[];
} {
  const pool = [...COLOR_TOKENS];
  const sequence: ColorToken[] = [];
  while (sequence.length < 4 && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length);
    const chosen = pool.splice(idx, 1)[0];
    if (chosen) sequence.push(chosen);
  }
  const choices = [...sequence].sort(() => rng() - 0.5);
  return { sequence, choices };
}

let cachedHistoryRaw: string | null = null;
const EMPTY_LEADERBOARD: readonly PiRushEntry[] = [];
let cachedHistoryList: readonly PiRushEntry[] = EMPTY_LEADERBOARD;

function readLeaderboard(): readonly PiRushEntry[] {
  if (typeof window === "undefined") return EMPTY_LEADERBOARD;
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (raw === cachedHistoryRaw) return cachedHistoryList;
    if (!raw) {
      cachedHistoryRaw = null;
      cachedHistoryList = EMPTY_LEADERBOARD;
      return EMPTY_LEADERBOARD;
    }
    const parsed = JSON.parse(raw) as PiRushEntry[];
    cachedHistoryRaw = raw;
    cachedHistoryList = Array.isArray(parsed) ? parsed.slice(0, 5) : EMPTY_LEADERBOARD;
    return cachedHistoryList;
  } catch {
    return EMPTY_LEADERBOARD;
  }
}

function saveLeaderboardEntry(entry: PiRushEntry): void {
  if (typeof window === "undefined") return;
  try {
    const next = [...readLeaderboard(), entry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(HISTORY_EVENT));
  } catch {
    // Ignore storage quota issues.
  }
}

export function PiRushGame() {
  const bestScore = useBestScore(STORAGE_KEY);
  const leaderboard = useSyncExternalStore<readonly PiRushEntry[]>(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      window.addEventListener(HISTORY_EVENT, onStoreChange);
      window.addEventListener("storage", onStoreChange);
      return () => {
        window.removeEventListener(HISTORY_EVENT, onStoreChange);
        window.removeEventListener("storage", onStoreChange);
      };
    },
    readLeaderboard,
    () => EMPTY_LEADERBOARD,
  );

  const { playSound } = usePortfolioUI();
  const apiBase = useApiBaseUrl();
  const {
    entries: remoteLeaderboard,
    setEntries: setRemoteLeaderboard,
    liveStatus,
  } = useArcadeLeaderboard(apiBase, "pi-rush", 5);
  const [phase, setPhase] = useState<RushPhase>("start");
  const [isDaily, setIsDaily] = useState(false);
  const [paused, setPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [reactionSamples, setReactionSamples] = useState<number[]>([]);
  const [savedCurrentRun, setSavedCurrentRun] = useState(false);
  const [playerAlias, setPlayerAlias] = useState(() => readArcadeAlias());

  const [mathQ, setMathQ] = useState<MathQuestion>(() => ({
    a: 7,
    b: 8,
    op: "+",
    answer: 15,
    options: [13, 14, 15, 16],
  }));
  const [memorySeq, setMemorySeq] = useState<ColorToken[]>([
    "Red",
    "Blue",
    "Green",
    "Yellow",
  ]);
  const [memoryChoices, setMemoryChoices] = useState<ColorToken[]>([
    "Green",
    "Yellow",
    "Red",
    "Blue",
  ]);
  const [memoryPreview, setMemoryPreview] = useState(true);
  const [memoryStep, setMemoryStep] = useState(0);
  const [tapState, setTapState] = useState<"wait" | "ready" | "early" | "done">("wait");

  const rngRef = useRef<() => number>(() => Math.random());
  const secondsLeftRef = useRef(TOTAL_SECONDS);
  const tapReadyAtRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);
  const previewTimerRef = useRef<number | null>(null);

  const elapsed = TOTAL_SECONDS - timeLeft;
  const roundIndex = Math.floor(elapsed / 15) % 3;
  const roundLabel =
    roundIndex === 0 ? "Quick Math" : roundIndex === 1 ? "Pattern Memory" : "Reaction Tap";
  const multiplier = streak >= 8 ? 3 : streak >= 4 ? 2 : 1;

  const clearTimers = useCallback(() => {
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
  }, []);

  const scheduleMemoryPreview = useCallback(() => {
    const { sequence, choices } = generateColorSequence(rngRef.current);
    setMemorySeq(sequence);
    setMemoryChoices(choices);
    setMemoryStep(0);
    setMemoryPreview(true);
    if (previewTimerRef.current !== null) window.clearTimeout(previewTimerRef.current);
    previewTimerRef.current = window.setTimeout(() => {
      setMemoryPreview(false);
    }, 1800);
  }, []);

  const scheduleReactionTap = useCallback(() => {
    setTapState("wait");
    if (tapTimerRef.current !== null) window.clearTimeout(tapTimerRef.current);
    const delay = 800 + Math.floor(rngRef.current() * 1400);
    tapTimerRef.current = window.setTimeout(() => {
      tapReadyAtRef.current = performance.now();
      setTapState("ready");
      playSound("signal");
    }, delay);
  }, [playSound]);

  const finishGame = useCallback(
    (finalScore: number) => {
      clearTimers();
      setPhase("end");
      updateHighScore(STORAGE_KEY, finalScore, "higher");
      playSound("confirm");
    },
    [clearTimers, playSound],
  );

  const startGame = (dailyMode: boolean) => {
    clearTimers();
    rngRef.current = dailyMode ? createMulberry32(getDailySeedNumber()) : () => Math.random();
    secondsLeftRef.current = TOTAL_SECONDS;
    setIsDaily(dailyMode);
    setPaused(false);
    setTimeLeft(TOTAL_SECONDS);
    setScore(0);
    setStreak(0);
    setLives(3);
    setCorrectCount(0);
    setWrongCount(0);
    setReactionSamples([]);
    setSavedCurrentRun(false);
    setMathQ(generateMathQuestion(rngRef.current));
    setPhase("playing");
    playSound("open");
  };

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    const intervalId = window.setInterval(() => {
      const next = secondsLeftRef.current - 1;
      secondsLeftRef.current = Math.max(0, next);
      setTimeLeft(secondsLeftRef.current);
      if (secondsLeftRef.current <= 0) {
        window.clearInterval(intervalId);
        setScore((latestScore) => {
          finishGame(latestScore);
          return latestScore;
        });
      }
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [finishGame, paused, phase]);

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    const timer = window.setTimeout(() => {
      if (roundIndex === 1) {
        scheduleMemoryPreview();
      } else if (roundIndex === 2) {
        scheduleReactionTap();
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [paused, phase, roundIndex, scheduleMemoryPreview, scheduleReactionTap]);

  const recordHit = useCallback(
    (basePoints: number) => {
      const gained = basePoints * multiplier;
      setScore((prev) => prev + gained);
      setStreak((prev) => prev + 1);
      setCorrectCount((prev) => prev + 1);
      playSound("confirm");
    },
    [multiplier, playSound],
  );

  const recordMiss = useCallback(() => {
    setWrongCount((prev) => prev + 1);
    setStreak(0);
    playSound("close");
    setLives((prev) => {
      const nextLives = prev - 1;
      if (nextLives <= 0) {
        setScore((latestScore) => {
          window.setTimeout(() => finishGame(latestScore), 180);
          return latestScore;
        });
      }
      return Math.max(0, nextLives);
    });
  }, [finishGame, playSound]);

  const handleMathChoice = useCallback(
    (val: number) => {
      if (val === mathQ.answer) {
        recordHit(100);
      } else {
        recordMiss();
      }
      setMathQ(generateMathQuestion(rngRef.current));
    },
    [mathQ.answer, recordHit, recordMiss],
  );

  const handleMemoryChoice = useCallback(
    (token: ColorToken) => {
      if (memoryPreview) return;
      if (token === memorySeq[memoryStep]) {
        const nextStep = memoryStep + 1;
        if (nextStep >= memorySeq.length) {
          recordHit(150);
          scheduleMemoryPreview();
        } else {
          setMemoryStep(nextStep);
          playSound("tick");
        }
      } else {
        recordMiss();
        scheduleMemoryPreview();
      }
    },
    [memoryPreview, memorySeq, memoryStep, playSound, recordHit, recordMiss, scheduleMemoryPreview],
  );

  const handleReactionTap = useCallback(() => {
    if (tapState === "wait") {
      setTapState("early");
      recordMiss();
      window.setTimeout(() => scheduleReactionTap(), 550);
    } else if (tapState === "ready") {
      const elapsedMs = Math.max(1, Math.round(performance.now() - tapReadyAtRef.current));
      setReactionSamples((prev) => [...prev, elapsedMs]);
      setTapState("done");
      recordHit(120);
      window.setTimeout(() => scheduleReactionTap(), 450);
    }
  }, [recordHit, recordMiss, scheduleReactionTap, tapState]);

  useEffect(() => {
    if (phase !== "playing" || paused) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

      if ((event.key === "Enter" || event.code === "Space") && roundIndex === 2) {
        event.preventDefault();
        handleReactionTap();
        return;
      }

      const num = Number(event.key);
      if (num >= 1 && num <= 4) {
        if (roundIndex === 0) {
          const opt = mathQ.options[num - 1];
          if (opt !== undefined) handleMathChoice(opt);
        } else if (roundIndex === 1 && !memoryPreview) {
          const token = memoryChoices[num - 1];
          if (token) handleMemoryChoice(token);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    handleMathChoice,
    handleMemoryChoice,
    handleReactionTap,
    mathQ.options,
    memoryChoices,
    memoryPreview,
    paused,
    phase,
    roundIndex,
  ]);

  const totalAttempts = correctCount + wrongCount;
  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100;
  const avgReaction =
    reactionSamples.length > 0
      ? Math.round(reactionSamples.reduce((a, b) => a + b, 0) / reactionSamples.length)
      : 0;
  const rank = getPiRushRank(score);

  const handleSaveToLeaderboard = () => {
    if (savedCurrentRun) return;
    saveLeaderboardEntry({
      id: `rush-${Date.now()}`,
      score,
      accuracy,
      avgReaction,
      rank,
      mode: isDaily ? "Daily" : "Arcade",
      at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    });
    updateHighScore(STORAGE_KEY, score, "higher");
    setSavedCurrentRun(true);
    playSound("confirm");

    if (apiBase) {
      const idempotencyKey = generateIdempotencyKey("pi-rush");
      const cleanAlias = writeArcadeAlias(playerAlias);
      void apiRequest<{ leaderboard: RemoteLeaderboardEntry[] }>("/api/v1/games/scores/", {
        method: "POST",
        timeoutMs: 2500,
        headers: { "X-Idempotency-Key": idempotencyKey },
        body: {
          game_id: "pi-rush",
          player_alias: cleanAlias,
          score,
          accuracy,
          avg_reaction_ms: avgReaction,
          mode: isDaily ? "daily" : "arcade",
          idempotency_key: idempotencyKey,
        },
      }).then((res) => {
        if (res.ok && Array.isArray(res.data.leaderboard)) {
          setRemoteLeaderboard(res.data.leaderboard);
        }
      });
    }
  };

  if (phase === "start") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--accent)]">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>FEATURED BRAIN ARCADE</span>
            </span>
            <h4 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
              60 seconds. 3 cycling rounds. One fast brain.
            </h4>
            <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
              Quick Math (0–15s) → Pattern Memory (15–30s) → Reaction Tap (30–45s), then cycling back. Best score:{" "}
              <strong className="font-mono text-[var(--text)]">
                {bestScore !== null ? `${bestScore} pts` : "Not set"}
              </strong>
              .
            </p>
          </div>

          <div className="w-full sm:w-56">
            <label
              htmlFor="pi-rush-alias"
              className="mb-1 block font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Leaderboard Alias
            </label>
            <input
              id="pi-rush-alias"
              name="player_alias"
              type="text"
              maxLength={32}
              value={playerAlias}
              onChange={(e) => setPlayerAlias(e.target.value)}
              placeholder="Player"
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 font-mono text-xs text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Today&apos;s Daily Challenge · {getDailySeedLabel()}
            </p>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Deterministic daily seed — same opening sequence every time today so you can practice and set a consistent personal record.
            </p>
            <button
              type="button"
              onClick={() => startGame(true)}
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white transition hover:bg-[var(--accent-hover)]"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Play Today&apos;s Challenge</span>
            </button>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Arcade Rules
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-[var(--text-secondary)]">
              <li>• 3 lives total across the 60-second sprint.</li>
              <li>• Consecutive streaks build ×2 (4+) and ×3 (8+) combo multipliers.</li>
              <li>• Press keys 1–4 for options, Enter or Space for Reaction Tap.</li>
            </ul>
            <button
              type="button"
              onClick={() => startGame(false)}
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <Play className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Play Free Arcade Run</span>
            </button>
          </div>
        </div>

        {remoteLeaderboard.length > 0 && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Global Backend Leaderboard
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
              {remoteLeaderboard.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--text-secondary)]"
                >
                  <span>
                    #{idx + 1} · <strong className="text-[var(--text)]">{item.score} pts</strong> ({item.rank_label || "Verified"}) · {item.player_alias}
                  </span>
                  <span>
                    {item.mode} · {item.accuracy !== null ? `${Math.round(item.accuracy)}% acc` : "—"}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {leaderboard.length > 0 && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Local Top Runs
            </p>
            <ol className="mt-2.5 grid gap-1.5 text-sm">
              {leaderboard.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--text-secondary)]"
                >
                  <span>
                    #{idx + 1} · <strong className="text-[var(--text)]">{item.score} pts</strong> ({item.rank})
                  </span>
                  <span>
                    {item.mode} · {item.accuracy}% acc · {item.at}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    );
  }

  if (phase === "end") {
    return (
      <div className="space-y-6 text-center">
        <div className="mx-auto max-w-md space-y-2">
          <Trophy className="mx-auto h-10 w-10 text-[var(--accent)]" aria-hidden="true" />
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
            {isDaily ? "Daily Challenge Complete" : "Arcade Run Complete"}
          </p>
          <p className="font-mono text-5xl font-bold tracking-tight text-[var(--text)]">{score}</p>
          <p className="text-lg font-semibold text-[var(--accent)]">Rank: {rank}</p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 font-mono text-xs">
          <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1">
            Accuracy: {accuracy}%
          </span>
          <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1">
            Avg tap: {avgReaction > 0 ? `${avgReaction} ms` : "—"}
          </span>
          <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1">
            Correct {correctCount} · Missed {wrongCount}
          </span>
          <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1">
            Best: {Math.max(bestScore ?? 0, score)} pts
          </span>
        </div>

        <div className="mx-auto w-full max-w-xs space-y-1.5">
          <label
            htmlFor="pi-rush-alias"
            className="block font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Leaderboard Alias
          </label>
          <input
            id="pi-rush-alias"
            name="player_alias"
            type="text"
            maxLength={32}
            value={playerAlias}
            onChange={(e) => setPlayerAlias(e.target.value)}
            placeholder="Player"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-center font-mono text-xs text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => startGame(isDaily)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            disabled={savedCurrentRun}
            onClick={handleSaveToLeaderboard}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)] disabled:opacity-60"
          >
            <span>{savedCurrentRun ? "Saved to Leaderboard" : "Save Run to Leaderboard"}</span>
          </button>
          <button
            type="button"
            onClick={() => setPhase("start")}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--text-secondary)] transition hover:text-[var(--text)]"
          >
            <span>Back to overview</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-medium text-[var(--accent)]">
            {roundLabel}
          </span>
          <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1">
            Score: <strong>{score}</strong>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1">
            <Flame className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            Streak {streak} (×{multiplier})
          </span>
          <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1">
            Lives: {"♥".repeat(lives)}{"♡".repeat(Math.max(0, 3 - lives))}
          </span>
          <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1">
            {timeLeft}s
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-medium text-[var(--text)]"
          >
            {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{paused ? "Resume" : "Pause"}</span>
          </button>
          <button
            type="button"
            onClick={() => startGame(isDaily)}
            className="inline-flex min-h-11 items-center justify-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restart</span>
          </button>
          <button
            type="button"
            onClick={() => {
              clearTimers();
              setPhase("start");
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text)]"
          >
            Quit
          </button>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="h-full bg-[var(--accent)] transition-all duration-300"
          style={{ width: `${(timeLeft / TOTAL_SECONDS) * 100}%` }}
        />
      </div>

      {paused ? (
        <div className="flex min-h-48 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] font-mono text-sm text-[var(--text-secondary)]">
          Paused — press Resume to keep playing.
        </div>
      ) : roundIndex === 0 ? (
        <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6">
          <p className="text-center font-mono text-4xl font-bold tracking-tight text-[var(--text)]">
            {mathQ.a} {mathQ.op} {mathQ.b} = ?
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {mathQ.options.map((opt, idx) => (
              <button
                key={`${opt}-${idx}`}
                type="button"
                onClick={() => handleMathChoice(opt)}
                className="flex h-14 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-mono text-lg font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
              >
                <span className="text-xs text-[var(--text-secondary)]">{idx + 1}.</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>
        </div>
      ) : roundIndex === 1 ? (
        <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6">
          {memoryPreview ? (
            <>
              <p className="text-center font-mono text-sm font-medium text-[var(--text)]">
                Memorize the sequence (order 1 → 4):
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {memorySeq.map((token, idx) => (
                  <span
                    key={`${token}-${idx}`}
                    className="flex h-16 w-24 items-center justify-center rounded-xl font-mono text-xs font-bold shadow-xs"
                    style={{
                      backgroundColor: COLOR_SWATCHES[token].bg,
                      color: COLOR_SWATCHES[token].text,
                    }}
                  >
                    {idx + 1}. {token}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="text-center font-mono text-sm font-medium text-[var(--text)]">
                Tap in sequence: step {memoryStep + 1} of {memorySeq.length}
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {memoryChoices.map((token, idx) => (
                  <button
                    key={token}
                    type="button"
                    onClick={() => handleMemoryChoice(token)}
                    className="flex h-14 items-center justify-center gap-1.5 rounded-xl font-mono text-sm font-bold transition hover:opacity-90"
                    style={{
                      backgroundColor: COLOR_SWATCHES[token].bg,
                      color: COLOR_SWATCHES[token].text,
                    }}
                  >
                    <span className="text-xs opacity-80">{idx + 1}.</span>
                    <span>{token}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6 text-center">
          <button
            type="button"
            onClick={handleReactionTap}
            className={`flex h-40 w-full items-center justify-center rounded-xl border font-mono text-xl font-bold transition ${
              tapState === "ready"
                ? "border-emerald-700 bg-emerald-600 text-white"
                : tapState === "early"
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
            }`}
          >
            {tapState === "ready"
              ? "TAP NOW!"
              : tapState === "early"
                ? "Too early — wait..."
                : tapState === "done"
                  ? "Recorded!"
                  : "Wait for green..."}
          </button>
          <p className="font-mono text-xs text-[var(--text-secondary)]">
            Press Enter, Space, or click when green · Avg tap:{" "}
            {avgReaction > 0 ? `${avgReaction} ms` : "—"}
          </p>
        </div>
      )}
    </div>
  );
}
