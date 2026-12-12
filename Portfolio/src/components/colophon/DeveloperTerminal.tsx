"use client";

import { useState } from "react";
import { Terminal } from "lucide-react";
import {
  autocompleteTerminalCommand,
  runTerminalCommand,
  TERMINAL_COMMANDS,
  type TerminalEntry,
} from "@/data/terminal";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { apiRequest, isBackendEnabled } from "@/lib/api";

const INITIAL_HISTORY: readonly TerminalEntry[] = [
  {
    command: "whoami",
    output: runTerminalCommand("whoami").output,
    kind: "info",
  },
];

export function DeveloperTerminal() {
  const { playSound } = usePortfolioUI();
  const [entries, setEntries] = useState<readonly TerminalEntry[]>(INITIAL_HISTORY);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<readonly string[]>(["whoami"]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);

  const execute = (raw: string) => {
    const trimmed = raw.trim();
    const result = runTerminalCommand(trimmed);

    if (result.kind === "clear") {
      playSound("close");
      setEntries([]);
    } else {
      playSound(result.kind === "error" ? "tick" : "confirm");
      setEntries((prev) => [...prev, result]);
    }

    if (trimmed.toLowerCase() === "backend" && isBackendEnabled()) {
      void apiRequest<{
        status: string;
        database: { vendor: string; journal_mode: string | null };
        cache: { ok: boolean };
        latency_ms: number;
      }>("/readyz/", { timeoutMs: 2000 }).then((res) => {
        if (res.ok) {
          setEntries((prev) => [
            ...prev,
            {
              command: "readyz",
              output: [
                `Live Status : ${res.data.status.toUpperCase()} (${res.data.latency_ms} ms)`,
                `DB Engine   : ${res.data.database.vendor}${res.data.database.journal_mode ? ` (${res.data.database.journal_mode.toUpperCase()})` : ""}`,
                `Cache Layer : ${res.data.cache.ok ? "ONLINE" : "DEGRADED"}`,
              ],
              kind: "info",
            },
          ]);
        }
      });
    }

    if (trimmed) {
      setHistory((prev) => [trimmed, ...prev.slice(0, 19)]);
    }
    setHistoryCursor(-1);
    setInput("");
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    execute(input);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Tab") {
      event.preventDefault();
      setInput(autocompleteTerminalCommand(input));
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.length === 0) return;
      const nextIndex = Math.min(historyCursor + 1, history.length - 1);
      setHistoryCursor(nextIndex);
      setInput(history[nextIndex] ?? "");
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setInput("");
        return;
      }
      const nextIndex = historyCursor - 1;
      setHistoryCursor(nextIndex);
      setInput(history[nextIndex] ?? "");
    }
  };

  return (
    <section
      aria-label="Interactive portfolio inspector CLI"
      className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--dark-surface)] text-[var(--dark-text)] shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
        <div className="flex items-center gap-2 font-mono text-xs text-white/80">
          <Terminal className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>pritam@portfolio:~ inspector</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TERMINAL_COMMANDS.slice(0, 6).map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => execute(cmd)}
              className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-white/80 transition hover:border-[var(--accent)] hover:text-white"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-72 space-y-3 overflow-y-auto p-5 font-mono text-xs leading-relaxed">
        {entries.length === 0 ? (
          <p className="text-white/55">Terminal cleared. Type &apos;help&apos; or click a command chip above.</p>
        ) : (
          entries.map((entry, idx) => (
            <div key={`${entry.command}-${idx}`} className="space-y-1">
              <p className="text-white/95">
                <span className="text-[var(--accent)]">$</span> {entry.command || "empty"}
              </p>
              {entry.output.map((line, lineIdx) => (
                <p
                  key={`${idx}-${lineIdx}`}
                  className={
                    entry.kind === "error"
                      ? "pl-3 text-amber-300 break-words"
                      : "pl-3 text-white/75 break-words"
                  }
                >
                  {line}
                </p>
              ))}
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-white/10 px-5 py-3"
      >
        <span className="font-mono text-xs text-[var(--accent)]" aria-hidden="true">
          $
        </span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Developer terminal command input"
          placeholder="Type 'help', 'stack', 'learninghub' — Tab autocompletes, ↑↓ history"
          className="w-full bg-transparent font-mono text-xs text-white placeholder:text-white/45 focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 rounded-full border border-white/20 px-3 py-1 font-mono text-[11px] text-white/85 transition hover:border-[var(--accent)] hover:text-white"
        >
          Run
        </button>
      </form>
    </section>
  );
}
