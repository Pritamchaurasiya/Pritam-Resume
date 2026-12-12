import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Rss } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { NotesAccordion } from "@/components/notes/NotesAccordion";

export const metadata: Metadata = {
  title: "Notes",
  description:
    "Concise engineering and learning notes from Pritam Chaurasiya in his own words, paired with full MDX blog essays.",
  alternates: { canonical: "/notes/" },
};

export default function NotesPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="editorial-container space-y-12">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-8">
          <div className="max-w-2xl">
            <p className="section-eyebrow">Notes / Learning Log</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
              Learning notes, in my own words.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              Concise takeaways from structuring LearningHub, separating backend layers, and designing calm editorial interfaces.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/blog/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white transition hover:bg-[var(--accent-hover)]"
            >
              <span>Long-form essays</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <a
              href="/feed.xml"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <Rss className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>RSS Feed</span>
            </a>
          </div>
        </header>

        <NotesAccordion notes={portfolio.notes} />
      </div>
    </div>
  );
}
