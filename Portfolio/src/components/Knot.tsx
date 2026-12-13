"use client";

import { useEffect, useRef, useState } from "react";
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
  const phase = useRef(0);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const curve = curves[shape]!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 640px)").matches;
    const pixels = compact ? 640 : 960;
    canvas.width = canvas.height = pixels;
    let frame = 0,
      last = 0,
      visible = false,
      tilt = 0,
      target = 0;
    function draw(time: number) {
      if (!ctx) return;
      const moving =
        !paused && !preferences.reduceMotion && !media.matches && visible && !document.hidden;
      if (moving) frame = requestAnimationFrame(draw);
      if (moving && time - last < (compact ? 40 : 32)) return;
      if (moving) phase.current += Math.min(time - last, 50) * 0.00032;
      last = time;
      tilt += (target - tilt) * 0.12;
      const a = phase.current;
      const angle = 0.35 + Math.sin(a) * 0.32 + tilt;
      const c = Math.cos(angle),
        s = Math.sin(angle);
      const points = curve.map(
        ([x, y, z]) => [x * c + z * s, y, z * c - x * s] as const,
      );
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
      ctx.setTransform(pixels/960, 0, 0, pixels/960, 0, 0);
      ctx.clearRect(0, 0, 960, 960);
      ctx.translate(480, 508);
      ctx.scale(127, 127);
      ctx.rotate(-0.42 + Math.sin(a * 0.74) * 0.22);
      for (const p of slices.sort((a, b) => a.z - b.z)) {
        const light = 0.5 + p.z * 0.11;
        const g = ctx.createLinearGradient(
          p.x - 0.42,
          p.y - 0.55,
          p.x + 0.42,
          p.y + 0.55,
        );
        g.addColorStop(0, "#ff9772");
        g.addColorStop(0.22, "#ff5924");
        g.addColorStop(0.52, "hsl(11 95% " + (33 + light * 30) + "%)");
        g.addColorStop(0.85, "#8c1406");
        g.addColorStop(1, "#420900");
        ctx.beginPath();
        ctx.ellipse(
          p.x,
          p.y,
          0.1 + 0.61 * p.ratio,
          0.71,
          p.angle,
          0,
          2 * Math.PI,
        );
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = 0.011;
        ctx.strokeStyle = "rgba(73,9,0,.6)";
        ctx.stroke();
      }
    }
    function restart() {
      cancelAnimationFrame(frame);
      draw(performance.now());
    }
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      restart();
    });
    observer?.observe(canvas);
    document.addEventListener("visibilitychange",restart);
    const move = (e: PointerEvent) => {
      target = (e.offsetX / canvas.clientWidth - 0.5) * 1.3;
    };
    const reset = () => {
      target = 0;
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", reset);
    media.addEventListener?.("change", restart);
    restart();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      document.removeEventListener("visibilitychange",restart);
      media.removeEventListener?.("change", restart);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
    };
  }, [paused, preferences.reduceMotion, shape]);

  return (
    <figure className="knot">
      <canvas
        ref={ref}
        width="960"
        height="960"
        aria-label={shapes[shape] + " sculpture"}
        role="img"
      />
      <figcaption aria-live="polite">
        Fig. 0{shape + 1} &nbsp; / &nbsp; {shapes[shape]}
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
