"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import type { FaqItem } from "@/types/portfolio";

export function ContactFAQ({ items }: { items: FaqItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section aria-label="Contact frequently asked questions" className="space-y-5">
      <div>
        <p className="section-eyebrow">FAQ</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)]">
          Common questions, answered honestly.
        </h2>
      </div>

      <div className="grid gap-3">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <article key={item.question} className="editorial-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-[var(--bg)]/60"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[var(--text)] sm:text-base">
                  <HelpCircle className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <span>{item.question}</span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform ${
                    isOpen ? "rotate-180 text-[var(--accent)]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="border-t border-[var(--border)] px-5 py-4 pl-12">
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.answer}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
