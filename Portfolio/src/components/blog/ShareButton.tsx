"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";

type ShareState = "idle" | "shared" | "copied" | "failed";

// Opens the phone's own share sheet where there is one, and copies the link
// everywhere else. The link is always the article's canonical address.
export function ShareButton({
  url,
  title,
  text,
}: {
  url: string;
  title: string;
  text?: string;
}) {
  const [state, setState] = useState<ShareState>("idle");
  const timer = useRef<number | undefined>(undefined);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
    };
  }, []);

  const settle = (next: ShareState) => {
    if (!mounted.current) return;
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => setState("idle"),
      next === "failed" ? 8000 : 2200,
    );
  };

  const share = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        settle("shared");
        return;
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      settle("copied");
    } catch {
      settle("failed");
    }
  };

  const done = state === "copied" || state === "shared";
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => void share()}
        className="no-print inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 font-mono text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
      >
        {done ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{state === "copied" ? "Link copied" : "Share"}</span>
        {state !== "copied" && <span className="sr-only"> this article</span>}
      </button>
      {state === "failed" && (
        <span className="font-mono text-xs break-all text-[var(--text-secondary)]">
          Copy this link: {url}
        </span>
      )}
      <span role="status" className="sr-only">
        {state === "copied" ? "Link copied" : state === "shared" ? "Shared" : ""}
      </span>
    </span>
  );
}
