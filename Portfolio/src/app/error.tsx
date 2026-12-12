"use client";

import { AlertTriangle, ArrowRight } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  void error;

  return (
    <section className="editorial-container flex min-h-[70vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="editorial-card w-full max-w-sm p-8 md:p-10">
        <div className="mb-4 flex items-center justify-center gap-2">
          <AlertTriangle className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text)]">
            Something went wrong
          </h2>
        </div>
        <p className="mb-6 text-sm leading-relaxed text-[var(--text-secondary)]">
          We ran into an unexpected problem while loading this page.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)] focus-visible:outline-[2px] focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)]"
        >
          <span>Try again</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
