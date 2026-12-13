"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Pause, Play, Shuffle } from "lucide-react";
import { usePortfolioUI } from "./providers/PortfolioProviders";

// Project a trefoil curve and paint its cross sections from back to front.
const shapes = ["Trefoil", "Orbit", "Bloom"] as const;
const curves = shapes.map((shape) =>
  Array.from({ length: 340 }, (_, i) => {
    const t = (i * Math.PI) / 170;
    if (shape === "Orbit")
      return [
        2.45 * Math.sin(t),
        1.85 * Math.sin(2 * t),
        1.45 * Math.cos(t),
      ] as const;
    if (shape === "Bloom") {
      const radius = 2.05 + 0.6 * Math.cos(5 * t);
      return [
        radius * Math.cos(t),
        radius * Math.sin(t),
        Math.sin(5 * t),
      ] as const;
    }
    return [
      Math.sin(t) + 2 * Math.sin(2 * t),
      Math.cos(t) - 2 * Math.cos(2 * t),
      -Math.sin(3 * t),
    ] as const;
  }),
);

export function Knot() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { preferences } = usePortfolioUI();
  const [paused, setPaused] = useState(false);
  const [shape, setShape] = useState(0);
  const controls = useEffectEvent(() => ({
    shape,
    paused,
    reduced: preferences.reduceMotion,
  }));
  const refresh = useRef<() => void>(() => {});
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    // Keep the current geometry when another selection interrupts a morph.
    const curve = curves[0]!.map((point) => [...point]);
    const from = curve.map((point) => [...point]);
    const morphMs = 780;
    let selected = 0,
      elapsed = morphMs,
      phase = 0,
      pitch = 0,
      targetPitch = 0;

    const palette = Array.from({ length: 32 }, (_, i) => {
      const g = ctx.createLinearGradient(-0.42, -0.55, 0.42, 0.55);
      g.addColorStop(0, "#ff9772");
      g.addColorStop(0.22, "#ff5924");
      g.addColorStop(0.52, "hsl(11 95% " + (38 + (i * 20) / 31) + "%)");
      g.addColorStop(0.85, "#8c1406");
      g.addColorStop(1, "#420900");
      return g;
    });
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const small = matchMedia("(max-width: 640px)");
    let compact = small.matches;
    let pixels = compact ? 640 : 960;
    canvas.width = canvas.height = pixels;
    let frame = 0,
      last = 0,
      visible = false,
      tilt = 0,
      target = 0;
    function draw(time: number) {
      if (!ctx) return;
      const state = controls();
      const still = state.reduced || media.matches || state.paused;
      const moving = !still && visible && !document.hidden;
      if (moving) frame = requestAnimationFrame(draw);
      if (
        moving &&
        last &&
        time - last < (compact ? 1000 / 30 - 1 : 1000 / 45 - 1)
      )
        return;
      const dt = moving && last ? Math.min(time - last, 64) : 0;
      last = time;
      const changed = selected !== state.shape;
      if (changed) {
        selected = state.shape;
        elapsed = 0;
        curve.forEach((point, i) => {
          from[i] = point.slice();
        });
      }
      if (
        elapsed < morphMs &&
        (!state.paused || changed || media.matches || state.reduced)
      ) {
        elapsed =
          still || !observer ? morphMs : Math.min(morphMs, elapsed + dt);
        const t = elapsed / morphMs;
        const blend = t * t * (3 - 2 * t);
        const end = curves[selected]!;
        curve.forEach((point, i) => {
          for (let j = 0; j < 3; j++)
            point[j] = from[i]![j]! * (1 - blend) + end[i]![j]! * blend;
        });
      }
      phase += dt * 0.00034;
      const ease = 1 - Math.exp(-dt / 145);
      tilt += (target - tilt) * ease;
      pitch += (targetPitch - pitch) * ease;
      const a = phase;
      const cp = Math.cos(pitch),
        sp = Math.sin(pitch);
      const angle = 0.35 + Math.sin(a) * 0.32 + tilt;
      const c = Math.cos(angle),
        s = Math.sin(angle);
      const points = curve.map(([x = 0, y = 0, z = 0]) => {
        const depth = z * c - x * s;
        return [
          x * c + z * s,
          y * cp - depth * sp,
          depth * cp + y * sp,
        ] as const;
      });
      const slices = points.map(([x, y, z], i) => {
        const [nx, ny, nz] = points[(i + 1) % points.length]!;
        return {
          x,
          y,
          z,
          angle: Math.atan2(ny - y, nx - x),
          ratio: Math.abs(nz - z) / Math.hypot(nx - x, ny - y, nz - z),
        };
      });
      ctx.setTransform(pixels / 960, 0, 0, pixels / 960, 0, 0);
      ctx.clearRect(0, 0, 960, 960);
      // Reuse local-space gradients and project each slice into canvas pixels.
      const roll = -0.42 + Math.sin(a * 0.74) * 0.22;
      const scale = pixels * 0.124;
      const u = scale * Math.cos(roll),
        v = scale * Math.sin(roll);
      ctx.lineWidth = 0.011;
      ctx.strokeStyle = "rgba(73,9,0,.6)";
      for (const p of slices.sort((a, b) => a.z - b.z)) {
        ctx.setTransform(
          u,
          v,
          -v,
          u,
          pixels * 0.5 + p.x * u - p.y * v,
          pixels * 0.51 + p.x * v + p.y * u,
        );
        const index = Math.max(0, Math.min(31, Math.round(15.5 + p.z * 5)));
        ctx.beginPath();
        ctx.ellipse(0, 0, 0.1 + 0.61 * p.ratio, 0.71, p.angle, 0, 2 * Math.PI);
        ctx.fillStyle = palette[index]!;
        ctx.fill();

        ctx.stroke();
      }
    }
    function restart() {
      cancelAnimationFrame(frame);
      last = 0;
      if (canvas && compact !== small.matches) {
        compact = small.matches;
        pixels = compact ? 640 : 960;
        canvas.width = canvas.height = pixels;
      }
      draw(performance.now());
    }
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = !!entry?.isIntersecting;
            restart();
          });
    refresh.current = restart;
    observer?.observe(canvas);
    small.addEventListener?.("change", restart);
    document.addEventListener("visibilitychange", restart);
    const move = (e: PointerEvent) => {
      if (
        !e.isPrimary ||
        media.matches ||
        controls().paused ||
        controls().reduced
      )
        return;
      const rect = canvas.getBoundingClientRect();
      target = ((e.clientX - rect.left) / rect.width - 0.5) * 1.26;
      targetPitch = (0.5 - (e.clientY - rect.top) / rect.height) * 0.78;
    };
    const reset = () => {
      target = targetPitch = 0;
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", reset);
    canvas.addEventListener("pointercancel", reset);
    media.addEventListener?.("change", restart);
    restart();
    return () => {
      cancelAnimationFrame(frame);
      refresh.current = () => {};
      observer?.disconnect();
      small.removeEventListener?.("change", restart);
      canvas.removeEventListener("pointercancel", reset);
      document.removeEventListener("visibilitychange", restart);
      media.removeEventListener?.("change", restart);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
    };
  }, []);
  useEffect(() => {
    refresh.current();
  }, [paused, preferences.reduceMotion, shape]);

  return (
    <figure className="knot" data-paused={paused}>
      <div className="orbit-track" aria-hidden="true" />
      <canvas
        ref={ref}
        width="960"
        height="960"
        aria-label={shapes[shape] + " sculpture"}
        role="img"
      />
      <figcaption aria-live="polite">
        <span key={shape}>
          Fig. 0{shape + 1} &nbsp; / &nbsp; {shapes[shape]}
        </span>
      </figcaption>
      <button
        className="cycle"
        type="button"
        aria-label="Change sculpture"
        title="Change sculpture"
        onClick={() => setShape((shape + 1) % shapes.length)}
      >
        <Shuffle size={16} />
      </button>
      {!preferences.reduceMotion && (
        <button
          type="button"
          aria-label={paused ? "Play sculpture" : "Pause sculpture"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      )}
    </figure>
  );
}
