"use client";

import { useState } from "react";
import Link from "@/components/IntentLink";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { LearningNote } from "@/types/portfolio";

export function NotesAccordion({ notes }: { notes: LearningNote[] }) {
  const [openIds, setOpenIds] = useState<string[]>(() =>
    notes[0] ? [notes[0].id] : [],
  );

  const toggleNote = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const allExpanded = openIds.length === notes.length && notes.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-[var(--text-secondary)]">
          {notes.length} notes · Select any card to expand or collapse
        </p>
        <button
          type="button"
          onClick={() =>
            setOpenIds(allExpanded ? [] : notes.map((note) => note.id))
          }
          className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)]"
        >
          {allExpanded ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <div className="grid gap-3">
        {notes.map((note) => {
          const isOpen = openIds.includes(note.id);
          return (
            <article key={note.id} className="editorial-card overflow-hidden">
              <button
                type="button"
                onClick={() => toggleNote(note.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-[var(--bg)]/60 sm:p-6"
              >
                <div>
                  <span className="inline-flex rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)]">
                    {note.tag}
                  </span>
                  <h2 className="mt-2 text-lg font-semibold tracking-tight text-[var(--text)]">
                    {note.title}
                  </h2>
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[var(--text-secondary)] transition-transform ${
                    isOpen ? "rotate-180 text-[var(--accent)]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="border-t border-[var(--border)] px-5 py-4 sm:px-6">
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {note.body}
                  </p>
                  {note.relatedBlogSlug && (
                    <div className="mt-3">
                      <Link
                        href={`/blog/${note.relatedBlogSlug}/`}
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--accent)] hover:underline"
                      >
                        <span>Read full essay in /blog/</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
