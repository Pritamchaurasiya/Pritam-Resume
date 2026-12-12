"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";

interface WorkflowStage {
  readonly number: string;
  readonly title: string;
  readonly summary: string;
  readonly points: readonly string[];
}

const STAGES: readonly WorkflowStage[] = [
  {
    number: "01",
    title: "Problem Discovery",
    summary: "Understand users, constraints, and existing systems before writing code.",
    points: ["Clarify real requirements", "Audit constraints", "Define measurable scope"],
  },
  {
    number: "02",
    title: "Architecture & Build",
    summary: "Design modular data models, clean interfaces, and strict type contracts.",
    points: ["Server-first structure", "Typed domain schemas", "Isolated client islands"],
  },
  {
    number: "03",
    title: "Production Ship",
    summary: "Verify across automated checks, real viewports, and security boundaries.",
    points: ["Typecheck, lint & tests", "Responsive 360px+ QA", "Strict headers & export"],
  },
  {
    number: "04",
    title: "Monitoring & Ownership",
    summary: "Observe real behavior, document gaps transparently, and iterate.",
    points: ["Measure performance", "Fix edge cases early", "Keep docs honest"],
  },
];

export function ApproachSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-approach-card]");
      if (cards.length === 0) return;

      gsap.from(cards, {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.09,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: root,
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="approach"
      ref={sectionRef}
      aria-label="How a System Gets to Production"
      className="border-b border-[var(--border)] py-16 sm:py-24"
    >
      <div className="editorial-container space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="section-eyebrow">Development Approach</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[var(--text)] sm:text-4xl">
              How a system gets to production.
            </h2>
          </div>

          <Link
            href="/approach/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <span>Explore 19-step lifecycle</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((stage) => (
            <article
              key={stage.number}
              data-approach-card
              className="editorial-card flex flex-col justify-between p-6"
            >
              <div>
                <p className="font-mono text-xs font-medium text-[var(--accent)]">
                  {stage.number}
                </p>
                <h3 className="mt-2 text-lg font-semibold tracking-tight text-[var(--text)]">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {stage.summary}
                </p>
              </div>

              <ul className="mt-5 space-y-1.5 border-t border-[var(--border)] pt-4 font-mono text-[11px] text-[var(--text-secondary)]">
                {stage.points.map((pt) => (
                  <li key={pt}>· {pt}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
