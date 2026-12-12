"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown, FastForward } from "lucide-react";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";

interface IntroParallaxSceneProps {
  hasIntroImages?: boolean;
}

/**
 * 2.5D 300vh scroll-choreographed intro stage using GSAP ScrollTrigger inside
 * gsap.context() with clean matchMedia degradation on mobile and reduced motion.
 */
export function IntroParallaxScene({ hasIntroImages = false }: IntroParallaxSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const desksLeftRef = useRef<HTMLDivElement>(null);
  const desksRightRef = useRef<HTMLDivElement>(null);
  const propsLeftRef = useRef<HTMLDivElement>(null);
  const propsRightRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const tiltCardRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);

  const { scrollTo } = useSmoothScroll();
  const ui = usePortfolioUI();
  const playSound = ui.playSound;
  const prefReduceMotion =
    (ui as { preferences?: { reduceMotion?: boolean } }).preferences?.reduceMotion ?? false;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") return;

    const prefersReduced =
      prefReduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.85,
            onUpdate: (self) => {
              if (progressTextRef.current) {
                const pct = Math.min(100, Math.max(0, Math.round(self.progress * 100)));
                progressTextRef.current.textContent = `${String(pct).padStart(2, "0")}%`;
              }
            },
          },
        });

        tl.to(
          wallRef.current,
          { scale: 4.2, opacity: 0.12, transformOrigin: "50% 42%", ease: "none" },
          0,
        )
          .to(skyRef.current, { scale: 1.22, yPercent: -8, ease: "none" }, 0)
          .to(desksLeftRef.current, { xPercent: -18, opacity: 0.1, ease: "none" }, 0)
          .to(desksRightRef.current, { xPercent: 18, opacity: 0.1, ease: "none" }, 0)
          .to(propsLeftRef.current, { xPercent: -46, opacity: 0, ease: "none" }, 0)
          .to(propsRightRef.current, { xPercent: 46, opacity: 0, ease: "none" }, 0)
          .to(headlineRef.current, { yPercent: -32, opacity: 0, scale: 0.92, ease: "none" }, 0)
          .to(cueRef.current, { opacity: 0, yPercent: 18, ease: "none" }, 0);
      });

      mm.add("(max-width: 767px)", () => {
        gsap.to(headlineRef.current, {
          opacity: 0,
          yPercent: -16,
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });
      });
    }, containerRef);

    // Tactile desktop-only 2.5D pointer tilt on the studio note (zero React re-renders)
    let rafId = 0;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer || !tiltCardRef.current) return;
      const rect = container.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        if (!tiltCardRef.current) return;
        const rotY = (nx * 3.2).toFixed(2);
        const rotX = (-ny * 2.6).toFixed(2);
        tiltCardRef.current.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotate(-1deg)`;
      });
    };

    const onPointerLeave = () => {
      if (tiltCardRef.current) {
        tiltCardRef.current.style.transform = "";
      }
    };

    if (finePointer) {
      container.addEventListener("pointermove", onPointerMove, { passive: true });
      container.addEventListener("pointerleave", onPointerLeave);
    }

    return () => {
      ctx.revert();
      if (rafId) window.cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [prefReduceMotion]);

  const handleSkipIntro = () => {
    playSound("tick");
    scrollTo("#hero", { offset: -64 });
  };

  return (
    <section
      ref={containerRef}
      aria-label="Interactive 2.5D studio intro"
      className="no-print relative h-[220vh] border-b border-[var(--border)] md:h-[300vh]"
    >
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] min-h-[540px] w-full flex-col items-center justify-center overflow-hidden bg-[var(--bg)]">
        {/* Floating Skip Intro + live scroll depth */}
        <div className="absolute top-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 sm:top-7">
          <button
            type="button"
            onClick={handleSkipIntro}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/92 px-4 py-1.5 font-mono text-[11px] font-medium tracking-wider text-[var(--text)] uppercase shadow-sm backdrop-blur-md transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <FastForward className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
            <span>Skip intro</span>
          </button>
          <span
            ref={progressTextRef}
            aria-hidden="true"
            className="hidden rounded-full border border-[var(--border)] bg-[var(--surface)]/85 px-2.5 py-1.5 font-mono text-[10px] text-[var(--text-secondary)] shadow-sm backdrop-blur-md md:inline-block"
          >
            00%
          </span>
        </div>

        {/* Depth 1: Dawn Horizon Sky Background */}
        <div
          ref={skyRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
        >
          {hasIntroImages ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/intro/sky-bg.webp"
              alt=""
              className="h-full w-full object-cover opacity-80"
            />
          ) : (
            <div className="relative h-full w-full overflow-hidden">
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--accent) 22%, transparent) 0%, var(--accent-soft) 34%, var(--bg) 76%)",
                }}
              />
              <svg
                viewBox="0 0 1200 720"
                className="h-full w-full object-cover opacity-70"
                preserveAspectRatio="xMidYMid slice"
              >
                <circle cx="600" cy="270" r="92" fill="var(--accent)" fillOpacity="0.16" />
                <circle cx="600" cy="270" r="54" fill="var(--accent)" fillOpacity="0.24" />
                <path
                  d="M0 540 Q 280 450 560 510 T 1200 470 L 1200 720 L 0 720 Z"
                  fill="var(--accent)"
                  fillOpacity="0.08"
                />
                <path
                  d="M0 600 Q 340 530 700 580 T 1200 545 L 1200 720 L 0 720 Z"
                  fill="currentColor"
                  fillOpacity="0.05"
                />
              </svg>
            </div>
          )}
        </div>

        {/* Depth 2: Architectural Room Wall & Cutout Window Frame */}
        <div
          ref={wallRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
        >
          {hasIntroImages ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/intro/room-wall.webp"
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="relative flex h-[78%] w-[90%] max-w-4xl items-center justify-center rounded-3xl border border-[var(--border)] bg-[var(--surface)]/78 shadow-md backdrop-blur-[2px]">
              <div className="relative flex h-[64%] w-[60%] max-w-md flex-col items-center justify-center rounded-2xl border-4 border-[var(--border)] bg-transparent p-6 shadow-inner">
                <div className="absolute inset-x-0 top-1/2 h-px bg-[var(--border)]" />
                <div className="absolute inset-y-0 left-1/2 w-px bg-[var(--border)]" />
                <span className="relative z-10 rounded-full border border-[var(--border)] bg-[var(--surface)]/90 px-3 py-1 font-mono text-[10px] tracking-widest text-[var(--text-secondary)] uppercase">
                  Studio Window · Dawn Light
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Depth 3: Midground Engineering Desks (splits outward on scroll) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-10 mx-auto hidden max-w-5xl items-end justify-between px-10 md:flex"
        >
          <div
            ref={desksLeftRef}
            className="w-64 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-4 shadow-md will-change-transform"
          >
            {hasIntroImages ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/intro/desks-mid.webp" alt="" className="h-24 w-full rounded-lg object-cover" />
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                  <span className="h-2 w-2 rounded-full bg-[var(--border)]" />
                  <span className="ml-auto font-mono text-[9px] text-[var(--text-secondary)]">
                    terminal
                  </span>
                </div>
                <div className="space-y-1 rounded-lg border border-[var(--border)] bg-[var(--dark-surface)] p-2.5 font-mono text-[10px] text-[var(--dark-text)]">
                  <p className="text-[var(--accent)]">$ next build</p>
                  <p className="text-white/75">routes verified · ready</p>
                </div>
              </div>
            )}
          </div>

          <div
            ref={desksRightRef}
            className="w-64 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-4 shadow-md will-change-transform"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] tracking-wider text-[var(--accent)] uppercase">
                  Architecture Sketch
                </span>
                <span className="font-mono text-[10px] text-[var(--text-secondary)]">200 OK</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5">
                <span className="h-7 rounded border border-[var(--border)] bg-[var(--surface)]" />
                <span className="h-7 rounded border border-[var(--accent)]/40 bg-[var(--accent-soft)]" />
                <span className="h-7 rounded border border-[var(--border)] bg-[var(--surface)]" />
              </div>
            </div>
          </div>
        </div>

        {/* Depth 4: Foreground studio props */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-5 mx-auto hidden max-w-6xl items-end justify-between px-6 md:flex"
        >
          <div
            ref={propsLeftRef}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 font-mono text-[11px] text-[var(--text-secondary)] shadow-md will-change-transform"
          >
            {hasIntroImages ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/intro/foreground-props.webp" alt="" className="h-14 w-24 rounded object-cover" />
            ) : (
              <span>[⌘K] Command Palette · [N] Guide</span>
            )}
          </div>

          <div
            ref={propsRightRef}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 font-mono text-[11px] text-[var(--text-secondary)] shadow-md will-change-transform"
          >
            <span>Next.js · Django · Postgres</span>
          </div>
        </div>

        {/* Taped handwritten-style centerpiece */}
        <div
          ref={headlineRef}
          className="relative z-20 mx-4 max-w-xl text-center will-change-transform"
        >
          <div
            ref={tiltCardRef}
            className="relative inline-block -rotate-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-7 py-6 shadow-md transition-transform duration-150 ease-out will-change-transform sm:px-10 sm:py-8"
          >
            <span
              aria-hidden="true"
              className="absolute -top-3 left-6 h-5 w-14 -rotate-6 rounded-xs border border-[var(--border)] bg-[var(--accent-soft)]/90"
            />
            <span
              aria-hidden="true"
              className="absolute -top-3 right-6 h-5 w-14 rotate-6 rounded-xs border border-[var(--border)] bg-[var(--accent-soft)]/90"
            />

            <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--accent)] uppercase">
              Pritam Chaurasiya · Studio Notes
            </p>
            <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--text)] italic sm:text-4xl">
              &ldquo;there&apos;s no chaos in production&rdquo;
            </p>
            <p className="mt-2 font-mono text-xs text-[var(--text-secondary)]">
              Scroll to step inside — clear architecture, honest code, repeatable tests.
            </p>
          </div>
        </div>

        {/* Bottom scroll cue */}
        <div
          ref={cueRef}
          className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1.5 text-[var(--text-secondary)]"
        >
          <span className="font-mono text-[10px] tracking-[0.14em] uppercase">
            Scroll to explore
          </span>
          <ChevronDown className="h-4 w-4 animate-bounce text-[var(--accent)]" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
