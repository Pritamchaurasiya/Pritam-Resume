"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

type CopyState = "idle" | "copied" | "failed";

export function CodeBlock({ children }: { children?: ReactNode }) {
  const pre = useRef<HTMLPreElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [state, setState] = useState<CopyState>("idle");
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    const text = (pre.current?.textContent ?? "").replace(/\n$/, "");
    let next: CopyState = "copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = "failed";
      // Select the code so the visitor can copy it by hand.
      const block = pre.current;
      const selection = window.getSelection();
      if (block && selection) {
        const range = document.createRange();
        range.selectNodeContents(block);
        selection.removeAllRanges();
        selection.addRange(range);
        block.focus();
      }
    }
    if (!mounted.current) return;
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2200);
  };

  return (
    <div className="relative my-5">
      <pre
        ref={pre}
        tabIndex={0}
        className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--dark-surface)] p-4 pr-24 font-mono text-xs text-[var(--dark-text)]"
      >
        {children}
      </pre>
      <button
        type="button"
        onClick={copy}
        className="no-print absolute top-2 right-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 font-mono text-xs font-medium text-[var(--dark-text)] transition hover:bg-white/20"
      >
        {state === "copied" ? (
          <Check size={14} aria-hidden="true" />
        ) : (
          <Copy size={14} aria-hidden="true" />
        )}
        <span>
          {state === "copied" ? "Copied" : state === "failed" ? "Selected" : "Copy"}
        </span>
        <span className="sr-only"> code</span>
      </button>
      <span role="status" className="sr-only">
        {state === "copied" ? "Code copied" : state === "failed" ? "Could not copy. The code is selected, so copy it with your keyboard." : ""}
      </span>
    </div>
  );
}
