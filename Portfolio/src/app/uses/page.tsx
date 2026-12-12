import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { portfolio } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Uses",
  description:
    "The real editor, version control, web frameworks, and testing tools Pritam Chaurasiya uses — with zero fabricated hardware.",
  alternates: { canonical: "/uses/" },
};

export default function UsesPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="editorial-container space-y-12">
        <header className="max-w-3xl border-b border-[var(--border)] pb-8">
          <p className="section-eyebrow">Uses</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
            Setup, stack &amp; daily tools.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            What I actually use across editing, version control, building interfaces, and verifying code — no invented desk gear or affiliate lists.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          {portfolio.uses.map((tool) => (
            <article key={tool.name} className="editorial-card p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[var(--text)]">{tool.name}</h2>
                <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent)]">
                  {tool.category}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {tool.detail}
              </p>
            </article>
          ))}
        </section>

        <section className="editorial-card flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h2 className="text-base font-semibold text-[var(--text)]">
              Want to inspect the architecture behind this site?
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Read the Colophon for design tokens and technical rules, or try tools inside Playground.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/playground/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white transition hover:bg-[var(--accent-hover)]"
            >
              <span>Open Playground</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/colophon/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <span>Colophon</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
