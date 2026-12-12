"use client";

import { useEffect, useRef } from "react";
import { Palette, X } from "lucide-react";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { ThemeStudioPanel } from "@/components/layout/ThemeStudioPanel";

function ThemeStudioModalContent() {
  const { setThemeStudioOpen } = usePortfolioUI();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    pauseScroll();
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 20);
    return () => {
      resumeScroll();
      window.clearTimeout(timer);
      const prev = previousFocusRef.current;
      if (prev && document.body.contains(prev)) {
        prev.focus({ preventScroll: true });
      }
    };
  }, [pauseScroll, resumeScroll]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Theme Studio"
      className="no-print fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4 backdrop-blur-xs sm:p-6"
      onClick={() => setThemeStudioOpen(false)}
    >
      <div className="mx-auto flex min-h-full max-w-4xl items-start justify-center py-6">
        <div
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-7"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-5 flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Palette className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-[var(--text)]">
                  Theme Studio
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Presets, custom accent color, corner radius, text scale &amp; accessibility options — saved locally.
                </p>
              </div>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setThemeStudioOpen(false)}
              aria-label="Close Theme Studio"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <ThemeStudioPanel />
        </div>
      </div>
    </div>
  );
}

export function ThemeStudioDialog() {
  const { themeStudioOpen } = usePortfolioUI();
  if (!themeStudioOpen) return null;
  return <ThemeStudioModalContent />;
}
