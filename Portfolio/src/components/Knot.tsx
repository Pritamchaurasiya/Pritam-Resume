"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Pause, Play, ArrowRight, Blend, Orbit, Flower2 } from "lucide-react";
import { usePortfolioUI } from "./providers/PortfolioProviders";

// Project a trefoil curve and paint its cross sections from back to front.
// Reusable metal finishes. Each palette has a narrow reflected light band and
// a darker rim, so the far and near crossings remain distinct on a small screen.
const pigments = [
  ["#ffecd0", "#ffc082", 19, "#923413", "#441a10", "rgba(85,24,6,.5)"],
  ["#e2f9ff", "#94d9fa", 220, "#243f90", "#0d1c50", "rgba(6,19,87,.54)"],
  ["#fff0ed", "#ffbdcd", 337, "#93264a", "#49112e", "rgba(83,4,36,.51)"],
] as const;
const shapes = ["Trefoil", "Orbit", "Bloom"] as const;
const shapeIcons = [Blend, Orbit, Flower2] as const;
// How strongly near parts grow and far parts shrink, and the drawing size.
const depthOfView = 0.045;
const zoom = 0.113;
// Small beads circling the sculpture, passing behind and in front of it.
const motes = Array.from({ length: 11 }, (_, i) => ({
  radius: 2.95 + (i % 4) * 0.14,
  speed: 0.00016 * ((i % 3) + 1) * (i % 2 ? 1 : -1),
  offset: i * 2.399,
  tilt: ((i % 5) - 2) * 0.34,
  lift: ((i % 7) - 3) * 0.46,
  size: 0.034 + (i % 3) * 0.018,
}));
const smooth = (t: number) => t * t * (3 - 2 * t);
function sampleCurves(count: number) {
  return shapes.map((shape) =>
    Array.from({ length: count }, (_, i) => {
      const t = (i * 2 * Math.PI) / count;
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
}

// Project the same centreline into the static HTML. It also works on devices
// without a canvas context, and remains in place until a frame is painted.
const outlines = sampleCurves(84).map((curve) => {
  const points = curve.map(([x, y, z]) => {
    const projected = x * Math.cos(0.35) + z * Math.sin(0.35);
    const k =
      1 / (1 - (z * Math.cos(0.35) - x * Math.sin(0.35)) * depthOfView);
    const u = 100 * zoom * k * Math.cos(-0.42);
    const v = 100 * zoom * k * Math.sin(-0.42);
    return (
      Math.round(50 + projected * u - y * v) +
      "," +
      Math.round(51 + projected * v + y * u)
    );
  });
  return "M" + points.join(" ") + "Z";
});

export function Knot({ hi = false }: { hi?: boolean }) {
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const cycle = (step = 1) =>
    setShape((n) => (n + step + shapes.length) % shapes.length);
  const ref = useRef<HTMLCanvasElement>(null);
  // A tap asks the drawing loop for one spin and a light ripple.
  const taps = useRef(0);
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
    const small = matchMedia("(max-width: 640px)");
    // Sample once per mount. Do not regenerate or re-sort the model on resize.
    const count = small.matches ? 256 : 340;
    const curves = sampleCurves(count);
    const seam = 34 / count;
    // Keep the current geometry when another selection interrupts a morph.
    const curve = curves[0]!.map((point) => [...point]);
    const from = curve.map((point) => [...point]);
    // Keep points in curve order for tangents and sort only the drawing list.
    const points = curve.map((_, i) => ({
      x: 0,
      y: 0,
      z: 0,
      k: 1,
      angle: 0,
      ratio: 0,
      order: i / count,
    }));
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
    const morphMs = 920,
      introMs = 1800,
      pulseMs = 800;
    // Time that only advances while the artwork is allowed to move.
    let clock = 0,
      intro = 0,
      pulse = pulseMs,
      spin = 0,
      spinTarget = 0,
      seenTaps = taps.current;
    let selected = 0,
      elapsed = morphMs,
      phase = 0,
      pitch = 0,
      targetPitch = 0;

    const palettes = pigments.map(([glint, bright, hue, shade, edge]) =>
      Array.from({ length: 32 }, (_, i) => {
        const g = ctx.createLinearGradient(-0.42, -0.55, 0.42, 0.55);
        const light = 34 + (i * 24) / 31;
        const core = (delta: number) => `hsl(${hue} 79% ${light + delta}%)`;
        g.addColorStop(0, shade);
        g.addColorStop(0.085, bright);
        g.addColorStop(0.16, glint);
        g.addColorStop(0.25, bright);
        g.addColorStop(0.42, core(4));
        g.addColorStop(0.61, core(-9));
        g.addColorStop(0.8, edge);
        g.addColorStop(0.94, shade);
        g.addColorStop(1, bright);
        return g;
      }),
    );
    // A reflected light band, in the same local space as the metal gradients.
    const sheen = ctx.createLinearGradient(-0.42, -0.55, 0.42, 0.55);
    sheen.addColorStop(0, "rgba(255,250,240,0)");
    sheen.addColorStop(0.17, "rgba(255,255,252,1)");
    sheen.addColorStop(0.36, "rgba(255,238,214,.4)");
    sheen.addColorStop(0.66, "rgba(255,238,214,0)");
    const media = matchMedia("(prefers-reduced-motion: reduce)");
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
    let painted = false;
    let unavailable = false;
    let frame = 0,
      last = 0,
      visible = typeof IntersectionObserver === "undefined",
      tilt = 0,
      target = 0;
    function draw(time: number) {
      if (!ctx || unavailable) return;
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
        const end = curves[selected]!;
        curve.forEach((point, i) => {
          // A wave runs around the tube. The delay repeats with the curve, so
          // neighbouring points never tear apart.
          const delay = 0.175 * (1 - Math.cos((i * 2 * Math.PI) / count));
          const blend = smooth(Math.max(0, Math.min(1, t * 1.35 - delay)));
          for (let j = 0; j < 3; j++)
            point[j] = from[i]![j]! * (1 - blend) + end[i]![j]! * blend;
        });
        updateLengths();
      }
      if (changed && !still) spinTarget += 2 * Math.PI;
      if (seenTaps !== taps.current) {
        seenTaps = taps.current;
        if (!still) {
          spinTarget += 2 * Math.PI;
          pulse = 0;
        }
      }
      if (still || !observer) {
        intro = introMs;
        pulse = pulseMs;
        spin = spinTarget;
      } else {
        intro = Math.min(introMs, intro + dt);
        pulse = Math.min(pulseMs, pulse + dt);
        spin += (spinTarget - spin) * (1 - Math.exp(-dt / 250));
      }
      // One welcoming turn, starting from the pose of the still preview.
      const greet = 2 * Math.PI * smooth(intro / introMs);
      clock += dt;
      phase += dt * 0.00034;
      const ease = 1 - Math.exp(-dt / 145);
      tilt += (target - tilt) * ease;
      pitch += (targetPitch - pitch) * ease;
      const a = phase;
      const elevation = pitch + Math.sin(a * 0.81) * 0.14;
      const cp = Math.cos(elevation),
        sp = Math.sin(elevation);
      const angle = 0.35 + Math.sin(a) * 0.32 + tilt + spin + greet;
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
        p.k = 1 / (1 - p.z * depthOfView);
      }
      for (let i = 0; i < points.length; i++) {
        const p = points[i]!,
          next = points[(i + 1) % points.length]!;
        const dx = next.x * next.k - p.x * p.k,
          dy = next.y * next.k - p.y * p.k,
          dz = next.z - p.z;
        p.angle = Math.atan2(dy, dx);
        p.ratio = Math.abs(dz) * inverseLengths[i]!;
      }
      ctx.resetTransform();
      ctx.clearRect(0, 0, pixels, pixels);
      // Reuse local-space gradients and project each slice into canvas pixels.
      const roll = -0.42 + Math.sin(a * 0.74) * 0.22;
      const scale = pixels * zoom;
      const u = scale * Math.cos(roll),
        v = scale * Math.sin(roll);
      const reduced = state.reduced || media.matches;
      // A slow hover, drawn inside the canvas so the element itself never moves.
      // It starts level with the still preview.
      const hover = reduced ? 0 : 0.013 * Math.sin(clock / 1750);
      const middle = pixels * (0.51 - hover);
      const hue = pigments[selected]![2];
      const drawMotes = (front: boolean) => {
        ctx.resetTransform();
        ctx.fillStyle = `hsl(${hue} 82% 55%)`;
        for (const mote of motes) {
          const turn = mote.offset + clock * mote.speed;
          const x = mote.radius * Math.cos(turn),
            z = mote.radius * Math.sin(turn);
          if (z >= 0 !== front) continue;
          const k = 1 / (1 - z * depthOfView);
          ctx.globalAlpha = 0.55 + 0.35 * (z / mote.radius);
          ctx.beginPath();
          ctx.arc(
            pixels * 0.5 + x * k * scale,
            middle + (mote.lift + z * mote.tilt) * k * scale,
            mote.size * k * scale,
            0,
            2 * Math.PI,
          );
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      };
      if (pulse < pulseMs) {
        const t = pulse / pulseMs;
        ctx.globalAlpha = 0.6 * (1 - t);
        ctx.strokeStyle = `hsl(${hue} 82% 55%)`;
        ctx.lineWidth = scale * 0.09 * (1 - t);
        ctx.beginPath();
        ctx.arc(
          pixels * 0.5,
          middle,
          scale * (1.4 + 2.5 * (1 - (1 - t) ** 3)),
          0,
          2 * Math.PI,
        );
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      drawMotes(false);
      const glint = (clock / 4200) % 1;
      ctx.lineWidth = 0.011;
      const palette = palettes[selected]!;
      ctx.strokeStyle = pigments[selected]![5];
      for (const p of slices.sort((a, b) => a.z - b.z)) {
        const x = p.x * p.k,
          y = p.y * p.k;
        ctx.setTransform(
          u * p.k,
          v * p.k,
          -v * p.k,
          u * p.k,
          pixels * 0.5 + x * u - y * v,
          middle + x * v + y * u,
        );
        const index = Math.max(0, Math.min(31, Math.round(15.5 + p.z * 5)));
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          seam + (0.71 - seam) * p.ratio,
          0.71,
          p.angle,
          0,
          2 * Math.PI,
        );
        ctx.fillStyle = palette[index]!;
        ctx.fill();
        ctx.stroke();
        // Light travels round the tube.
        const gap = Math.abs(p.order - glint);
        const near = reduced
          ? 0
          : Math.max(0, 1 - Math.min(gap, 1 - gap) / 0.075);
        if (near > 0.15) {
          ctx.globalAlpha = near ** 2 * 0.62;
          ctx.fillStyle = sheen;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      drawMotes(true);
      if (!painted && canvas) {
        canvas.dataset.painted = "true";
        painted = true;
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

    function lost() {
      cancelAnimationFrame(frame);
      unavailable = true;
      painted = false;
      if (canvas) delete canvas.dataset.painted;
    }
    function restored() {
      unavailable = false;
      restart();
    }
    canvas.addEventListener("contextlost", lost);
    canvas.addEventListener("contextrestored", restored);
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
      canvas.removeEventListener("contextlost", lost);
      canvas.removeEventListener("contextrestored", restored);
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
    <figure
      className="knot"
      data-shape={shape}
      data-paused={paused}
      lang={hi ? "hi" : "en"}
    >
      <div className="instrument">
        <div className="art-aura" key={shape} aria-hidden="true" />
        <div className="orbit-track" aria-hidden="true" />
        <div className="art-light" aria-hidden="true" />
        <span key={"index-" + shape} className="art-index" aria-hidden="true">
          0{shape + 1} / 03
        </span>
        <canvas
          ref={ref}
          width="960"
          height="960"
          aria-label={shapes[shape] + (hi ? " आकृति" : " sculpture")}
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
            if (Math.hypot(dx, e.clientY - origin.y) < 8) taps.current += 1;
            else if (
              Math.abs(dx) > 48 &&
              Math.abs(dx) > 1.5 * Math.abs(e.clientY - origin.y)
            )
              cycle(dx < 0 ? 1 : -1);
          }}
        />
        <svg
          className="art-print"
          aria-hidden="true"
          viewBox="0 0 100 100"
          fill="none"
          strokeLinejoin="round"
        >
          <defs>
            <linearGradient id="sculpture-ink" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="var(--ink)" />
              <stop offset=".32" stopColor="var(--art)" />
              <stop offset=".46" stopColor="var(--surface)" />
              <stop offset=".62" stopColor="var(--art)" />
              <stop offset="1" stopColor="var(--ink)" />
            </linearGradient>
          </defs>
          <path d={outlines[shape]} stroke="var(--art)" strokeWidth="15.5" />
          <path
            d={outlines[shape]}
            stroke="url(#sculpture-ink)"
            strokeWidth="14.6"
          />
          <path
            d={outlines[shape]}
            stroke="var(--bg)"
            strokeDasharray=".18 1.5"
            strokeWidth="13.7"
            opacity=".36"
          />
        </svg>
      </div>
      <figcaption>
        <div
          className="shape-picks"
          role="group"
          aria-label={hi ? "आकृति चुनें" : "Choose a sculpture"}
        >
          {shapes.map((name, i) => {
            const Icon = shapeIcons[i]!;
            return (
              <button
                type="button"
                key={name}
                onClick={() => setShape(i)}
                title={name}
                aria-label={hi ? name + " दिखाएँ" : "Show " + name}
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
          aria-label={hi ? "आकृति बदलें" : "Change sculpture"}
          title={hi ? "आकृति बदलें" : "Change sculpture"}
          onClick={() => cycle()}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              cycle(e.key === "ArrowLeft" ? -1 : 1);
            }
          }}
        >
          {hi ? "अगली आकृति" : "Next shape"}{" "}
          <ArrowRight size={15} aria-hidden="true" />
        </button>
        {!preferences.reduceMotion && (
          <button
            type="button"
            className="pause-art"
            aria-label={
              hi
                ? paused
                  ? "एनिमेशन चलाएँ"
                  : "एनिमेशन रोकें"
                : paused
                  ? "Play sculpture"
                  : "Pause sculpture"
            }
            title={
              hi
                ? paused
                  ? "एनिमेशन चलाएँ"
                  : "एनिमेशन रोकें"
                : paused
                  ? "Play sculpture"
                  : "Pause sculpture"
            }
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
