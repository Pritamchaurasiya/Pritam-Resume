"use client";

import { useEffect, useState } from "react";
import { ArrowRightLeft, Braces, Check, Clock, Copy, Eye, Pause, Play, RotateCcw } from "lucide-react";
import { normalizeHex, wcagContrastRatio } from "@/lib/color";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";

type TimerMode = "focus" | "break";
type ConversionKind = "px-rem" | "rem-px" | "c-f" | "f-c" | "km-mi" | "mi-km";

function PomodoroTimerCard() {
  const [mode, setMode] = useState<TimerMode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(1500);
  const [running, setRunning] = useState(false);
  const { playSound } = usePortfolioUI();

  const totalSeconds = mode === "focus" ? 1500 : 300;
  const progress = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playSound("signal");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playSound, running]);

  const switchMode = (nextMode: TimerMode) => {
    setMode(nextMode);
    setRunning(false);
    setSecondsLeft(nextMode === "focus" ? 1500 : 300);
    playSound("tick");
  };

  return (
    <article className="editorial-card flex flex-col justify-between p-4 sm:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[var(--text)]">Pomodoro Timer</h2>
          </div>
          <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] p-0.5">
            {(["focus", "break"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => switchMode(tab)}
                aria-pressed={mode === tab}
                className={`rounded-full px-3 py-1 font-mono text-[11px] font-medium transition ${
                  mode === tab
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                }`}
              >
                {tab === "focus" ? "Focus 25:00" : "Break 05:00"}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
          Client-side 25 min focus / 5 min break timer.
        </p>

        <div className="my-6 flex justify-center">
          <svg
            width="128"
            height="128"
            viewBox="0 0 128 128"
            role="img"
            aria-label={`Pomodoro timer ${minutes}:${seconds}`}
          >
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="var(--border)"
              strokeWidth="9"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              transform="rotate(-90 64 64)"
            />
            <text
              x="64"
              y="70"
              textAnchor="middle"
              fontSize="22"
              fontWeight="700"
              fill="var(--text)"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {minutes}:{seconds}
            </text>
          </svg>
        </div>
      </div>

      <div className="space-y-3">
        {secondsLeft === 0 && (
          <p role="status" className="text-center font-mono text-xs font-medium text-[var(--accent)]">
            {mode === "focus" ? "Focus block finished — take a break." : "Break complete — back to focus."}
          </p>
        )}
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(totalSeconds);
              setRunning((prev) => !prev);
              playSound("tick");
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white transition hover:bg-[var(--accent-hover)]"
          >
            {running ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{running ? "Pause" : "Start"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(totalSeconds);
              playSound("tick");
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </article>
  );
}

function formatConversion(kind: ConversionKind, rawValue: string): string {
  const num = Number.parseFloat(rawValue);
  if (!Number.isFinite(num)) return "—";
  switch (kind) {
    case "px-rem":
      return `${(num / 16).toFixed(3)} rem`;
    case "rem-px":
      return `${(num * 16).toFixed(1)} px`;
    case "c-f":
      return `${((num * 9) / 5 + 32).toFixed(1)} °F`;
    case "f-c":
      return `${(((num - 32) * 5) / 9).toFixed(1)} °C`;
    case "km-mi":
      return `${(num * 0.621371).toFixed(3)} mi`;
    case "mi-km":
      return `${(num / 0.621371).toFixed(3)} km`;
  }
}

function UnitConverterCard() {
  const [kind, setKind] = useState<ConversionKind>("px-rem");
  const [rawValue, setRawValue] = useState("16");
  const result = formatConversion(kind, rawValue);

  return (
    <article className="editorial-card flex flex-col justify-between p-4 sm:p-6">
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[var(--text)]">Unit Converter</h2>
          </div>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            CSS spacing (px/rem), temperature (°C/°F), and distance (km/mi).
          </p>
        </div>

        <div>
          <label
            htmlFor="unit-conv-kind"
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Conversion
          </label>
          <select
            id="unit-conv-kind"
            value={kind}
            onChange={(e) => setKind(e.target.value as ConversionKind)}
            className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="px-rem">Pixels → rem (÷ 16)</option>
            <option value="rem-px">rem → Pixels (× 16)</option>
            <option value="c-f">Celsius → Fahrenheit</option>
            <option value="f-c">Fahrenheit → Celsius</option>
            <option value="km-mi">Kilometres → Miles</option>
            <option value="mi-km">Miles → Kilometres</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="unit-conv-val"
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Input value
          </label>
          <input
            id="unit-conv-val"
            type="text"
            inputMode="decimal"
            value={rawValue}
            onChange={(e) => setRawValue(e.target.value)}
            className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
          Converted result
        </span>
        <p aria-live="polite" className="mt-1 font-mono text-2xl font-semibold text-[var(--text)]">
          {result}
        </p>
      </div>
    </article>
  );
}

function ContrastCheckerCard() {
  const [fg, setFg] = useState("#141311");
  const [bg, setBg] = useState("#FAF9F6");
  const normalizedFg = normalizeHex(fg, "#141311");
  const normalizedBg = normalizeHex(bg, "#FAF9F6");
  const ratio = wcagContrastRatio(normalizedFg, normalizedBg);
  const aaPass = ratio >= 4.5;
  const aaaPass = ratio >= 7;

  return (
    <article className="editorial-card flex flex-col justify-between p-4 sm:p-6">
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[var(--text)]">Color Contrast Checker</h2>
          </div>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            Real WCAG relative-luminance calculation in the browser.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="wcag-fg"
              className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Foreground
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2">
              <input
                id="wcag-fg"
                type="color"
                value={normalizedFg}
                onChange={(e) => setFg(e.target.value)}
                className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span className="font-mono text-xs text-[var(--text)]">{normalizedFg}</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="wcag-bg"
              className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Background
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2">
              <input
                id="wcag-bg"
                type="color"
                value={normalizedBg}
                onChange={(e) => setBg(e.target.value)}
                className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span className="font-mono text-xs text-[var(--text)]">{normalizedBg}</span>
            </div>
          </div>
        </div>

        <div
          className="rounded-xl border border-[var(--border)] p-4"
          style={{ backgroundColor: normalizedBg, color: normalizedFg }}
        >
          <p className="text-sm font-semibold">Readable Sample Heading</p>
          <p className="mt-1 text-xs opacity-90">
            The quick brown fox jumps over the lazy dog — 123456.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3">
        <span aria-live="polite" className="font-mono text-sm font-semibold text-[var(--text)]">
          {ratio.toFixed(2)} : 1
        </span>
        <div className="flex gap-2 font-mono text-[11px]">
          <span
            className={`rounded-full px-2.5 py-0.5 ${
              aaPass
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border border-[var(--border)] text-[var(--text-secondary)]"
            }`}
          >
            AA {aaPass ? "Pass" : "Fail"}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 ${
              aaaPass
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border border-[var(--border)] text-[var(--text-secondary)]"
            }`}
          >
            AAA {aaaPass ? "Pass" : "Fail"}
          </span>
        </div>
      </div>
    </article>
  );
}

function JsonFormatterCard() {
  const [input, setInput] = useState('{"name":"Pritam","project":"LearningHub","openSource":true}');
  const [formatted, setFormatted] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(input) as unknown;
      setFormatted(JSON.stringify(parsed, null, 2));
      setErrorMsg("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Invalid JSON input");
      setFormatted("");
    }
  };

  const handleCopy = async () => {
    if (!formatted) return;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="editorial-card flex flex-col justify-between p-4 sm:p-6">
      <div className="space-y-3">
        <div>
          <div className="flex items-center gap-2">
            <Braces className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[var(--text)]">JSON Formatter</h2>
          </div>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            Validate and pretty-print JSON cleanly inside your browser.
          </p>
        </div>

        <div>
          <label
            htmlFor="playground-json-input"
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
          >
            JSON input
          </label>
          <textarea
            id="playground-json-input"
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='{"key": "value"}'
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleFormat}
            className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[var(--accent-hover)]"
          >
            Format &amp; Validate
          </button>
          <button
            type="button"
            onClick={() => {
              setInput("");
              setFormatted("");
              setErrorMsg("");
            }}
            className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text)]"
          >
            Clear
          </button>
          {formatted && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              {copied ? <Check className="h-3 w-3 text-[var(--accent)]" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? "Copied" : "Copy output"}</span>
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-2 font-mono text-xs text-[var(--text)]"
        >
          {errorMsg}
        </p>
      )}

      {formatted && (
        <div className="mt-3 space-y-1.5">
          <pre className="max-h-40 overflow-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--text)]">
            {formatted}
          </pre>
          <p role="status" className="font-mono text-[11px] font-medium text-[var(--accent)]">
            Valid JSON — formatted cleanly above.
          </p>
        </div>
      )}
    </article>
  );
}

export function PlaygroundTools() {
  return (
    <section aria-label="Browser micro tools" className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <PomodoroTimerCard />
      <UnitConverterCard />
      <ContrastCheckerCard />
      <JsonFormatterCard />
    </section>
  );
}
