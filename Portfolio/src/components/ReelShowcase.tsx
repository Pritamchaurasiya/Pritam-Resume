"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Film, Layers, Terminal, Gamepad2, Server } from "lucide-react";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";

interface ReelItem {
  readonly id: string;
  readonly label: string;
  readonly badge: string;
  readonly title: string;
  readonly caption: string;
  readonly routeOrUrl: string;
  readonly external?: boolean;
  readonly highlights: readonly string[];
  readonly kind: "film" | "product" | "backend" | "portfolio" | "arcade";
}

const REEL_ITEMS: readonly ReelItem[] = [
  {
    id: "launch-film",
    label: "Launch film",
    badge: "00 · Philosophy & Craft",
    title: "From raw problems to verifiable engineering.",
    caption:
      "Every project in this portfolio keeps a clear boundary between shipped code, active work in progress, and future roadmap items.",
    routeOrUrl: "/approach/",
    highlights: ["Discover & PRD", "Clean Architecture", "Automated QA", "Honest Iteration"],
    kind: "film",
  },
  {
    id: "learninghub",
    label: "LearningHub",
    badge: "01 · E-Learning Product",
    title: "Structured courses, ebooks, tests, and AI study support.",
    caption:
      "Full-stack platform combining modular Django REST services with Flutter and React interfaces plus a live Cloudflare Pages preview.",
    routeOrUrl: "https://learninghub-385.pages.dev",
    external: true,
    highlights: ["Courses & Paths", "Interactive Ebooks", "Tests Engine", "AI Tutor"],
    kind: "product",
  },
  {
    id: "django-core",
    label: "Django API Core",
    badge: "02 · Backend Systems",
    title: "Domain-separated Django REST apps & async pipeline.",
    caption:
      "Organized under django_backend/apps/ with SimpleJWT auth, PostgreSQL relational schemas, Redis cache, Celery, and Django Channels.",
    routeOrUrl: "/work/",
    highlights: ["apps/users", "apps/courses", "Postgres + Redis", "Docker Compose"],
    kind: "backend",
  },
  {
    id: "portfolio-system",
    label: "Portfolio & Résumé",
    badge: "03 · Editorial Web",
    title: "Next.js 16 App Router, 2.5D intro & printable A4 CV.",
    caption:
      "Keyboard-first navigation with cmdk (⌘K), bilingual Portfolio Guide (N), static RSS feed (/feed.xml), and A4 print stylesheets.",
    routeOrUrl: "/resume/",
    highlights: ["2.5D Scroll Intro", "cmdk Palette", "A4 Print CSS", "Vitest Suite"],
    kind: "portfolio",
  },
  {
    id: "arcade-cli",
    label: "Arcade & CLI",
    badge: "04 · Interactive Experiments",
    title: "Orbit Dodge canvas arcade & interactive /colophon CLI.",
    caption:
      "Lazy-loaded browser games with SSR-safe local best scores alongside a keyboard-accessible terminal inspector.",
    routeOrUrl: "/games/",
    highlights: ["Reaction Timer", "Memory Match", "Orbit Dodge", "Colophon CLI"],
    kind: "arcade",
  },
];

export function ReelShowcase() {
  const [activeId, setActiveId] = useState<string>(REEL_ITEMS[0]!.id);
  const { playSound } = usePortfolioUI();
  const active = REEL_ITEMS.find((item) => item.id === activeId) ?? REEL_ITEMS[0]!;

  const Icon =
    active.kind === "film"
      ? Film
      : active.kind === "backend"
        ? Server
        : active.kind === "arcade"
          ? Gamepad2
          : active.kind === "portfolio"
            ? Terminal
            : Layers;

  return (
    <section
      aria-label="Project Reels & System Previews"
      className="border-b border-[var(--border)] bg-[var(--surface)] py-16 sm:py-24"
    >
      <div className="editorial-container space-y-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="section-eyebrow">System Reels</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[var(--text)] sm:text-4xl">
              Inspect how every layer fits together.
            </h2>
          </div>

          {/* Pill / Tab Switcher with layoutId */}
          <div
            role="tablist"
            aria-label="Switch preview reel"
            className="no-scrollbar flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-1.5"
          >
            {REEL_ITEMS.map((item) => {
              const selected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    playSound("tick");
                    setActiveId(item.id);
                  }}
                  className={`relative rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                    selected
                      ? "text-white"
                      : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="reel-tab-indicator"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fixed 16:10 / responsive container -> zero layout shift */}
        <div className="editorial-card overflow-hidden">
          <div className="grid lg:grid-cols-[1.2fr_0.8fr]">
            <div className="relative flex min-h-[290px] flex-col justify-between border-b border-[var(--border)] bg-[var(--dark-surface)] p-6 text-[var(--dark-text)] sm:min-h-[360px] sm:p-8 lg:border-r lg:border-b-0">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{active.badge}</span>
                </span>
                <span className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] text-white/70">
                  Interactive Preview
                </span>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="my-auto py-6"
                >
                  <h3 className="text-2xl leading-snug font-semibold tracking-tight text-white sm:text-3xl">
                    {active.title}
                  </h3>
                  <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {active.highlights.map((chip) => (
                      <div
                        key={chip}
                        className="rounded-xl border border-white/12 bg-white/5 px-3 py-2.5 font-mono text-xs text-white/85"
                      >
                        {chip}
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-white/60">
                <span>Pritam Chaurasiya · Verified Build Preview</span>
                <span>0ms CLS swap</span>
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${active.id}-copy`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <p className="font-mono text-xs text-[var(--accent)]">
                    {active.external ? active.routeOrUrl.replace("https://", "") : active.routeOrUrl}
                  </p>
                  <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                    {active.caption}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 border-t border-[var(--border)] pt-5">
                {active.external ? (
                  <a
                    href={active.routeOrUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
                  >
                    <span>Open Live Preview</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={active.routeOrUrl}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
                  >
                    <span>Explore Route</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
