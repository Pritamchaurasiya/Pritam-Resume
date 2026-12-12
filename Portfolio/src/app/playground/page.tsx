import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PlaygroundTools } from "@/components/playground/PlaygroundTools";
import { DeveloperTerminal } from "@/components/colophon/DeveloperTerminal";
import { ThemeStudioPanel } from "@/components/layout/ThemeStudioPanel";

export const metadata: Metadata = {
  title: "Playground",
  description:
    "Client-side developer utilities (Pomodoro timer, unit converter, WCAG contrast checker, JSON formatter), interactive terminal CLI, and live Theme Studio.",
  alternates: { canonical: "/playground/" },
};

export default function PlaygroundPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="editorial-container space-y-14">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-8">
          <div className="max-w-2xl">
            <p className="section-eyebrow">Interactive Playground</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
              Mini tools &amp; live studio.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              Practical client-side utilities alongside the portfolio terminal CLI and full Theme Studio — zero external tracking or fake backend responses.
            </p>
          </div>
          <Link
            href="/games/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
          >
            <span>Open Games Arcade</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </header>

        <PlaygroundTools />

        <section id="terminal" className="scroll-mt-24 space-y-4">
          <div>
            <p className="section-eyebrow">Interactive Terminal</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              CLI Portfolio Inspector
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Type <code className="font-mono text-[var(--text)]">help</code>, use ↑/↓ history, or press Tab to autocomplete.
            </p>
          </div>
          <DeveloperTerminal />
        </section>

        <section id="theme-studio" className="scroll-mt-24 space-y-4">
          <div>
            <p className="section-eyebrow">Theme Studio</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              Customize Palette, Radius &amp; Accessibility
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Changes apply live across all pages and persist locally in your browser.
            </p>
          </div>
          <div className="editorial-card p-6 sm:p-8">
            <ThemeStudioPanel />
          </div>
        </section>
      </div>
    </div>
  );
}
