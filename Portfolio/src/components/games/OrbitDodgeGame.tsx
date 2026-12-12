"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { updateHighScore, useBestScore, useRemoteLeaderboard } from "@/lib/scores";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";

interface Obstacle {
  angle: number;
  lane: 0 | 1;
  speed: number;
}

const STORAGE_KEY = "pritam_game_best_orbit_score";

export function OrbitDodgeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "running" | "paused" | "gameover">("idle");
  const [score, setScore] = useState(0);
  const bestScore = useBestScore(STORAGE_KEY);
  const { remoteTop, submitRemoteScore } = useRemoteLeaderboard("orbit");
  const { playSound, theme } = usePortfolioUI();

  const stateRef = useRef<{
    playerAngle: number;
    lane: 0 | 1;
    obstacles: Obstacle[];
    score: number;
    spawnTimer: number;
    lastTime: number;
  }>({
    playerAngle: 0,
    lane: 1,
    obstacles: [],
    score: 0,
    spawnTimer: 0,
    lastTime: 0,
  });

  const resetAndStart = useCallback(() => {
    stateRef.current = {
      playerAngle: 0,
      lane: 1,
      obstacles: [{ angle: Math.PI, lane: 1, speed: -1.1 }],
      score: 0,
      spawnTimer: 0,
      lastTime: performance.now(),
    };
    setScore(0);
    setStatus("running");
    playSound("open");
  }, [playSound]);

  const flipLane = useCallback(() => {
    if (status === "idle" || status === "gameover") {
      resetAndStart();
      return;
    }
    if (status !== "running") return;
    stateRef.current.lane = stateRef.current.lane === 0 ? 1 : 0;
    playSound("tick");
  }, [playSound, resetAndStart, status]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.code !== "Space" && event.code !== "ArrowUp" && event.code !== "ArrowDown") return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (target instanceof HTMLButtonElement) return;
      event.preventDefault();
      flipLane();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flipLane]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let rafId = 0;

    const draw = (now: number) => {
      const st = stateRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - (st.lastTime || now)) / 1000));
      st.lastTime = now;

      if (status === "running") {
        const speedFactor = reducedMotion ? 0.72 : 1;
        st.playerAngle = (st.playerAngle + dt * 1.9 * speedFactor) % (Math.PI * 2);
        st.score += dt * 15;
        setScore(Math.floor(st.score));

        st.spawnTimer += dt;
        if (st.spawnTimer > 1.35) {
          st.spawnTimer = 0;
          if (st.obstacles.length < 5) {
            st.obstacles.push({
              angle: (st.playerAngle + Math.PI * 0.9 + Math.random() * 1.4) % (Math.PI * 2),
              lane: Math.random() > 0.5 ? 1 : 0,
              speed: -(0.95 + Math.min(1.2, st.score / 220)) * speedFactor,
            });
          }
        }

        for (const obs of st.obstacles) {
          obs.angle = (obs.angle + dt * obs.speed + Math.PI * 2) % (Math.PI * 2);
          if (obs.lane === st.lane) {
            let diff = Math.abs(obs.angle - st.playerAngle);
            if (diff > Math.PI) diff = Math.PI * 2 - diff;
            if (diff < 0.17) {
              const finalScore = Math.floor(st.score);
              setScore(finalScore);
              updateHighScore(STORAGE_KEY, finalScore, "higher");
              if (finalScore > 0) submitRemoteScore(finalScore);
              playSound("close");
              setStatus("gameover");
              break;
            }
          }
        }
      }

      const styles = getComputedStyle(document.documentElement);
      const borderCol = styles.getPropertyValue("--border").trim() || "#E6E0D8";
      const textSecondaryCol = styles.getPropertyValue("--text-secondary").trim() || "#77716A";
      const textCol = styles.getPropertyValue("--text").trim() || "#24211D";
      const accentCol = styles.getPropertyValue("--accent").trim() || "#D95B32";

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const innerR = 54;
      const outerR = 96;

      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = textSecondaryCol;
      ctx.font = "600 12px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(status === "gameover" ? "COLLISION" : "ORBIT", cx, cy);

      for (const obs of st.obstacles) {
        const r = obs.lane === 0 ? innerR : outerR;
        const ox = cx + Math.cos(obs.angle) * r;
        const oy = cy + Math.sin(obs.angle) * r;
        ctx.fillStyle = textCol;
        ctx.beginPath();
        ctx.rect(ox - 7, oy - 7, 14, 14);
        ctx.fill();
      }

      const pr = st.lane === 0 ? innerR : outerR;
      const px = cx + Math.cos(st.playerAngle) * pr;
      const py = cy + Math.sin(st.playerAngle) * pr;
      ctx.fillStyle = accentCol;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fill();

      if (status === "running") {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [playSound, status, submitRemoteScore, theme]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 font-mono text-xs">
          <span>
            Score: <strong>{score} pts</strong>
          </span>
          <span>
            Best: <strong className="text-[var(--accent)]">{bestScore !== null ? `${bestScore} pts` : "—"}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {(status === "running" || status === "paused") && (
            <button
              type="button"
              onClick={() => {
                stateRef.current.lastTime = performance.now();
                setStatus((s) => (s === "running" ? "paused" : "running"));
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
            >
              {status === "paused" ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{status === "paused" ? "Resume" : "Pause"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={resetAndStart}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{status === "idle" ? "Start" : "Restart"}</span>
          </button>
        </div>
      </div>

      <div
        ref={arenaRef}
        onClick={flipLane}
        role="button"
        tabIndex={0}
        aria-label="Orbit Dodge game canvas — click, tap, or press Space to switch lanes"
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            flipLane();
          }
        }}
        className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 select-none max-w-full touch-none"
        touch-action="none"
      >
        <canvas ref={canvasRef} width={280} height={250} className="max-w-full h-auto" />
        <p className="mt-2 text-center font-mono text-xs text-[var(--text-secondary)]">
          {status === "idle" && "Click, tap, or press Space to launch"}
          {status === "running" && "Tap or press Space / ↑↓ to switch orbit ring"}
          {status === "paused" && "Paused — use Resume to continue"}
          {status === "gameover" && `Final score: ${score} pts — tap or press Space to retry`}
        </p>
      </div>

      {remoteTop.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
          <span className="text-[var(--accent)]">Global High Scores:</span>
          {remoteTop.slice(0, 3).map((row, idx) => (
            <span key={row.id} className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5">
              #{idx + 1} {row.score} pts
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
