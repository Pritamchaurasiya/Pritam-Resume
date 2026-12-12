import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { portfolio } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Now",
  description:
    "What Pritam Chaurasiya is currently focused on, building, and learning — without fabricated milestones.",
  alternates: { canonical: "/now/" },
};

export default function NowPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="editorial-container space-y-12">
        <header className="max-w-3xl border-b border-[var(--border)] pb-8">
          <p className="section-eyebrow">Now</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
            What I&apos;m focused on right now.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            Current priorities across engineering, LearningHub exploration, and open collaboration — kept factual with zero invented dates or promises.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          {portfolio.now.map((item, idx) => (
            <article
              key={item.label}
              className={`editorial-card p-6 sm:p-7 ${idx === 0 ? "md:col-span-2" : ""}`}
            >
              <span className="inline-flex rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--accent)]">
                {item.label}
              </span>
              <h2 className="mt-3 text-xl font-semibold tracking-tight text-[var(--text)]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.detail}
              </p>
            </article>
          ))}
        </section>

        <div className="flex flex-wrap gap-3 border-t border-[var(--border)] pt-6">
          <Link
            href="/notes/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)]"
          >
            <span>Read short notes</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/blog/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)]"
          >
            <span>Full essays (/blog/)</span>
          </Link>
          <Link
            href="/approach/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)]"
          >
            <span>See 19-step workflow</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
