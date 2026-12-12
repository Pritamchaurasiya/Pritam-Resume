"use client";

import { useEffect, useRef } from "react";
import { Keyboard, X } from "lucide-react";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

interface ShortcutItem {
  readonly keys: string;
  readonly description: string;
}

const SHORTCUTS: readonly ShortcutItem[] = [
  { keys: "Ctrl / ⌘ + K  or  /", description: "Open Command Palette" },
  { keys: "N", description: "Open Portfolio Guide (English & Hinglish)" },
  { keys: "G", description: "Open interactive Games Arcade" },
  { keys: "T", description: "Toggle Light Editorial / Dark Charcoal theme" },
  { keys: "Shift + T", description: "Open Theme Studio (presets, accent & contrast)" },
  { keys: "?", description: "Show or hide this Keyboard Shortcuts dialog" },
  { keys: "Esc", description: "Close the active dialog or drawer" },
];

function ShortcutsDialogPanel() {
  const { setShortcutsOpen } = usePortfolioUI();
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    pauseScroll();
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    return () => {
      resumeScroll();
      previousFocusRef.current?.focus();
    };
  }, [pauseScroll, resumeScroll]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-xs"
      onClick={() => setShortcutsOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
              <Keyboard className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[var(--text)]">
                Keyboard Shortcuts
              </h2>
              <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                Global navigation helpers
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setShortcutsOpen(false)}
            aria-label="Close keyboard shortcuts"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-4 divide-y divide-[var(--border)]">
          {SHORTCUTS.map((item) => (
            <div key={item.keys} className="flex items-center justify-between gap-4 py-2.5 text-sm">
              <dt className="text-[var(--text-secondary)]">{item.description}</dt>
              <dd className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 font-mono text-xs text-[var(--text)]">
                {item.keys}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 font-mono text-[11px] text-[var(--text-secondary)]">
          Single-key shortcuts pause automatically while typing inside any input.
        </p>
      </div>
    </div>
  );
}

export function KeyboardShortcutsDialog() {
  const { shortcutsOpen } = usePortfolioUI();
  if (!shortcutsOpen) return null;
  return <ShortcutsDialogPanel />;
}
