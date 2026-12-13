"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Pause, Play, ArrowRight, Blend, Orbit, Flower2 } from "lucide-react";
import { usePortfolioUI } from "./providers/PortfolioProviders";

// Project a trefoil curve and paint its cross sections from back to front.
const pigments = [
  ["#ffad87", "#ff6029", 11, "#951d0c", "#450900", "rgba(73,9,0,.56)"],
  ["#b9e8ff", "#5c96ff", 222, "#2037a0", "#0c134d", "rgba(6,19,87,.6)"],
  ["#ffd1ed", "#ff71bc", 327, "#991356", "#490932", "rgba(83,4,61,.55)"],
] as const;
const shapes = ["Trefoil", "Orbit", "Bloom"] as const;
const shapeIcons = [Blend, Orbit, Flower2] as const;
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
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const cycle = (step = 1) =>
    setShape((n) => (n + step + shapes.length) % shapes.length);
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
    // Keep points in curve order for tangents and sort only the drawing list.
    const points = curve.map(() => ({ x: 0, y: 0, z: 0, angle: 0, ratio: 0 }));
    const slices = points.slice();
    // Rotation preserves segment length. Only a shape morph changes these lengths.
    const inverseLengths = new Float64Array(curve.length);
    function updateLengths() {
      for (let i = 0; i < curve.length; i++) {
        const a = curve[i]!,
          b = curve[(i + 1) % curve.length]!;
        inverseLengths[i] =
          1 /
          Math.max(
            1e-6,
            Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!),
          );
      }
    }
    updateLengths();
    const morphMs = 780;
    let selected = 0,
      elapsed = morphMs,
      phase = 0,
      pitch = 0,
      targetPitch = 0;

    const palettes = pigments.map(([glint, bright, hue, shade, edge]) =>
      Array.from({ length: 32 }, (_, i) => {
        const g = ctx.createLinearGradient(-0.42, -0.55, 0.42, 0.55);
        g.addColorStop(0, glint);
        g.addColorStop(0.22, bright);
        g.addColorStop(
          0.52,
          "hsl(" + hue + " 88% " + (38 + (i * 20) / 31) + "%)",
        );
        g.addColorStop(0.85, shade);
        g.addColorStop(1, edge);
        return g;
      }),
    );
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const small = matchMedia("(max-width: 640px)");
    let compact = small.matches;
    let pixels = 0;
    function sizeCanvas() {
      if (!canvas) return false;
      compact = small.matches;
      const density = Math.max(1.25, Math.min(2, window.devicePixelRatio || 1));
      const next = Math.min(
        compact ? 672 : 864,
        Math.max(320, Math.round(canvas.clientWidth * density)),
      );
      if (pixels === next) return false;
      pixels = next;
      canvas.width = canvas.height = pixels;
      return true;
    }
    sizeCanvas();
    let frame = 0,
      last = 0,
      visible = typeof IntersectionObserver === "undefined",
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
          const old = from[i]!;
          old[0] = point[0]!;
          old[1] = point[1]!;
          old[2] = point[2]!;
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
        updateLengths();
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
      for (let i = 0; i < curve.length; i++) {
        const coord = curve[i]!,
          p = points[i]!;
        const x = coord[0]!,
          y = coord[1]!,
          z = coord[2]!;
        const depth = z * c - x * s;
        p.x = x * c + z * s;
        p.y = y * cp - depth * sp;
        p.z = depth * cp + y * sp;
      }
      for (let i = 0; i < points.length; i++) {
        const p = points[i]!,
          next = points[(i + 1) % points.length]!;
        const dx = next.x - p.x,
          dy = next.y - p.y,
          dz = next.z - p.z;
        p.angle = Math.atan2(dy, dx);
        p.ratio = Math.abs(dz) * inverseLengths[i]!;
      }
      ctx.resetTransform();
      ctx.clearRect(0, 0, pixels, pixels);
      // Reuse local-space gradients and project each slice into canvas pixels.
      const roll = -0.42 + Math.sin(a * 0.74) * 0.22;
      const scale = pixels * 0.124;
      const u = scale * Math.cos(roll),
        v = scale * Math.sin(roll);
      ctx.lineWidth = 0.011;
      const palette = palettes[selected]!;
      ctx.strokeStyle = pigments[selected]![5];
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
      if (visible && !document.hidden) draw(performance.now());
    }
    function resize() {
      if (sizeCanvas()) restart();
    }
    const sizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    sizeObserver?.observe(canvas);
    window.addEventListener("resize", resize);
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = !!entry?.isIntersecting;
            restart();
          });
    refresh.current = restart;
    observer?.observe(canvas);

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
    return () => {
      cancelAnimationFrame(frame);
      refresh.current = () => {};
      observer?.disconnect();
      sizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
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
    <figure className="knot" data-shape={shape} data-paused={paused}>
      <div className="instrument">
        <div className="orbit-track" aria-hidden="true" />
        <canvas
          ref={ref}
          width="960"
          height="960"
          aria-label={shapes[shape] + " sculpture"}
          role="img"
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerCancel={() => {
            start.current = null;
          }}
          onLostPointerCapture={() => {
            start.current = null;
          }}
          onPointerUp={(e) => {
            const origin = start.current;
            if (!origin || origin.id !== e.pointerId) return;
            start.current = null;
            const dx = e.clientX - origin.x;
            if (
              Math.abs(dx) > 48 &&
              Math.abs(dx) > 1.5 * Math.abs(e.clientY - origin.y)
            )
              cycle(dx < 0 ? 1 : -1);
          }}
        />
      </div>
      <figcaption>
        <div
          className="shape-picks"
          role="group"
          aria-label="Choose a sculpture"
        >
          {shapes.map((name, i) => {
            const Icon = shapeIcons[i]!;
            return (
              <button
                type="button"
                key={name}
                onClick={() => setShape(i)}
                title={name}
                aria-label={"Show " + name}
                aria-pressed={shape === i}
              >
                <Icon size={19} aria-hidden="true" />
              </button>
            );
          })}
        </div>
        <span className="shape-name" aria-live="polite" aria-atomic="true">
          <span key={shape}>{shapes[shape]}</span>
        </span>
        <button
          className="cycle"
          type="button"
          aria-label="Change sculpture"
          title="Change sculpture"
          onClick={() => cycle()}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              cycle(e.key === "ArrowLeft" ? -1 : 1);
            }
          }}
        >
          Next shape <ArrowRight size={15} aria-hidden="true" />
        </button>
        {!preferences.reduceMotion && (
          <button
            type="button"
            className="pause-art"
            aria-label={paused ? "Play sculpture" : "Pause sculpture"}
            title={paused ? "Play sculpture" : "Pause sculpture"}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
