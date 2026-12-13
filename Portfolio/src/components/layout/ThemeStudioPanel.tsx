"use client";

import { useState } from "react";
import { Check, Copy, RotateCcw, Shuffle } from "lucide-react";
import {
  ACCENT_SWATCHES,
  THEME_PRESETS,
  type CornerRadiusStyle,
  type FontScaleSize,
} from "@/data/themes";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { wcagContrastRatio } from "@/lib/color";

export function ThemeStudioPanel() {
  const {
    preferences,
    updatePreferences,
    applyPreset,
    resetPreferences,
    playSound,
  } = usePortfolioUI();
  const [copiedJson, setCopiedJson] = useState(false);

  const previewBg = preferences.baseTheme === "charcoal" ? "#0B0C10" : "#FAF9F6";
  const previewText = preferences.baseTheme === "charcoal" ? "#F4F2ED" : "#141311";
  const radiusCss =
    preferences.radius === "sharp"
      ? "6px"
      : preferences.radius === "round"
        ? "24px"
        : "14px";
  const contrastRatio = wcagContrastRatio("#FFFFFF", preferences.accent);

  const handleRandomize = () => {
    const randomPreset =
      THEME_PRESETS[Math.floor(Math.random() * THEME_PRESETS.length)] ?? THEME_PRESETS[0]!;
    const randomAccent =
      ACCENT_SWATCHES[Math.floor(Math.random() * ACCENT_SWATCHES.length)] ?? randomPreset.accent;
    updatePreferences({
      presetId: "custom",
      baseTheme: randomPreset.baseTheme,
      accent: randomAccent,
    });
    playSound("confirm");
  };

  const handleCopyJson = async () => {
    const payload = JSON.stringify(preferences, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      playSound("confirm");
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      setCopiedJson(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs font-medium text-[var(--accent)]">
            Active preset:{" "}
            {THEME_PRESETS.find((p) => p.id === preferences.presetId)?.label ?? "Custom"}
          </span>
          <span className="font-mono text-xs text-[var(--text-secondary)]">
            Button white-text contrast: {contrastRatio.toFixed(2)}:1{" "}
            {contrastRatio >= 4.5 ? "(WCAG AA)" : "(Large text / bold)"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRandomize}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
          >
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Randomize</span>
          </button>
          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
          >
            {copiedJson ? (
              <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copiedJson ? "Copied JSON" : "Copy tokens"}</span>
          </button>
          <button
            type="button"
            onClick={resetPreferences}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--text)] hover:text-[var(--text)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset default</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Presets */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2 sm:p-5">
          <h3 className="text-sm font-semibold text-[var(--text)]">One-Click Presets</h3>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {THEME_PRESETS.map((preset) => {
              const selected = preferences.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  aria-pressed={selected}
                  className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--text-secondary)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-7 w-7 shrink-0 rounded-full border border-black/10"
                    style={{
                      background: `linear-gradient(135deg, ${preset.accent} 55%, ${
                        preset.baseTheme === "charcoal" ? "#0B0C10" : "#FAF9F6"
                      } 55%)`,
                    }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-[var(--text)]">
                      {preset.label}
                    </span>
                    <span className="block truncate text-[11px] text-[var(--text-secondary)]">
                      {preset.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Desktop & Mobile Preview */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2 sm:p-5">
          <h3 className="text-sm font-semibold text-[var(--text)]">Live Preview</h3>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-stretch">
            <div
              className="flex-1 border p-4 transition-all"
              style={{
                backgroundColor: previewBg,
                color: previewText,
                borderColor:
                  preferences.baseTheme === "charcoal"
                    ? "rgba(255,255,255,0.14)"
                    : "rgba(0,0,0,0.1)",
                borderRadius: radiusCss,
              }}
            >
              <span
                className="font-mono text-[10px] uppercase tracking-widest"
                style={{ color: preferences.accent }}
              >
                Desktop surface
              </span>
              <p className="mt-1.5 text-base font-semibold tracking-tight">
                Hello, I&apos;m Pritam —
              </p>
              <p className="mt-1 text-xs opacity-75">
                Building reliable software products and calm interfaces.
              </p>
              <span
                className="mt-3 inline-block px-3.5 py-1.5 text-xs font-medium text-white"
                style={{
                  backgroundColor: preferences.accent,
                  borderRadius: "9999px",
                }}
              >
                See the work →
              </span>
            </div>

            <div
              aria-hidden="true"
              className="w-24 shrink-0 border p-2.5 sm:self-center"
              style={{
                backgroundColor: previewBg,
                borderColor:
                  preferences.baseTheme === "charcoal"
                    ? "rgba(255,255,255,0.16)"
                    : "rgba(0,0,0,0.14)",
                borderRadius: radiusCss,
              }}
            >
              <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-current opacity-20" />
              <div
                className="h-9 w-full"
                style={{
                  backgroundColor: preferences.accent,
                  borderRadius: preferences.radius === "sharp" ? "4px" : "8px",
                }}
              />
              <div className="mt-2 h-1.5 w-full rounded-full bg-current opacity-20" />
              <div className="mt-1 h-1.5 w-2/3 rounded-full bg-current opacity-20" />
            </div>
          </div>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2 sm:p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Accent Color
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {ACCENT_SWATCHES.map((swatch) => {
                const selected = preferences.accent.toUpperCase() === swatch;
                return (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => {
                      updatePreferences({ presetId: "custom", accent: swatch });
                      playSound("tick");
                    }}
                    aria-label={`Select accent color ${swatch}`}
                    aria-pressed={selected}
                    className={`h-8 w-8 rounded-full border transition ${
                      selected ? "scale-110 ring-2 ring-[var(--text)] ring-offset-2" : "border-black/15"
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}

              <label className="ml-1 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--text)]">
                <input
                  type="color"
                  aria-label="Custom accent color picker"
                  value={preferences.accent}
                  onChange={(e) =>
                    updatePreferences({ presetId: "custom", accent: e.target.value })
                  }
                  className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[11px]">{preferences.accent}</span>
              </label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Canvas Mode
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
                {(
                  [
                    { id: "editorial", label: "Warm Paper" },
                    { id: "charcoal", label: "Deep Ink" },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      updatePreferences({ baseTheme: mode.id });
                      playSound("tick");
                    }}
                    aria-pressed={preferences.baseTheme === mode.id}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      preferences.baseTheme === mode.id
                        ? "bg-[var(--accent)] text-white"
                        : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Corner Radius
              </p>
              <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
                {(["soft", "sharp", "round"] as const satisfies readonly CornerRadiusStyle[]).map(
                  (radius) => (
                    <button
                      key={radius}
                      type="button"
                      onClick={() => {
                        updatePreferences({ radius });
                        playSound("tick");
                      }}
                      aria-pressed={preferences.radius === radius}
                      className={`rounded-lg px-2 py-1.5 text-xs font-medium capitalize transition ${
                        preferences.radius === radius
                          ? "bg-[var(--accent)] text-white"
                          : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                      }`}
                    >
                      {radius}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2 sm:p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Text Scale
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
              {(["S", "M", "L"] as const satisfies readonly FontScaleSize[]).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    updatePreferences({ fontSize: size });
                    playSound("tick");
                  }}
                  aria-pressed={preferences.fontSize === size}
                  className={`rounded-lg px-2 py-1.5 font-mono text-xs font-medium transition ${
                    preferences.fontSize === size
                      ? "bg-[var(--accent)] text-white"
                      : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
                >
                  {size === "S" ? "Small (S)" : size === "M" ? "Default (M)" : "Large (L)"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Accessibility Options
            </p>
            {(
              [
                {
                  key: "reduceMotion",
                  label: "Reduce motion & animations",
                  value: preferences.reduceMotion,
                },
                {
                  key: "highContrast",
                  label: "High contrast borders & secondary copy",
                  value: preferences.highContrast,
                },
                {
                  key: "focusHighlight",
                  label: "Extra-strong keyboard focus outline",
                  value: preferences.focusHighlight,
                },
              ] as const
            ).map((opt) => (
              <label
                key={opt.key}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-xs text-[var(--text)] hover:bg-[var(--surface)]"
              >
                <span>{opt.label}</span>
                <input
                  type="checkbox"
                  checked={opt.value}
                  onChange={(e) => {
                    updatePreferences({ [opt.key]: e.target.checked });
                    playSound("tick");
                  }}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
