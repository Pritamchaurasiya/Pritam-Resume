"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { LazyMotion, MotionConfig } from "motion/react";
import { soundEngine, type SoundEffect } from "@/lib/sound";
import {
  DEFAULT_PREFERENCES,
  findThemePreset,
  type PortfolioPreferences,
  type ThemePresetId,
} from "@/data/themes";
import { hexToRgba, normalizeHex, shadeHex } from "@/lib/color";
import { runThemeChange } from "@/lib/themeTransition";
import { PREFS_STORAGE_KEY, THEME_STORAGE_KEY } from "@/lib/themeBootstrap";

const loadMotionFeatures = () =>
  import("@/lib/motionFeatures").then((mod) => mod.default);

export type PortfolioTheme = "editorial" | "charcoal";

interface PortfolioUIContextValue {
  theme: PortfolioTheme;
  toggleTheme: () => void;
  preferences: PortfolioPreferences;
  updatePreferences: (patch: Partial<PortfolioPreferences>) => void;
  applyPreset: (presetId: Exclude<ThemePresetId, "custom">) => void;
  resetPreferences: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  playSound: (effect: SoundEffect) => void;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;
  themeStudioOpen: boolean;
  setThemeStudioOpen: (open: boolean) => void;
}

const PortfolioUIContext = createContext<PortfolioUIContextValue | null>(null);

const PREFS_CHANGE_EVENT = "pritam-theme-change";

// Holds the latest choice when the browser refuses to store it, so the page and
// the React state still agree for the rest of the visit.
let sessionPrefs: PortfolioPreferences | null = null;
let cachedPrefsKey = "";
let cachedPrefsValue: PortfolioPreferences = DEFAULT_PREFERENCES;

function readItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // storage blocked: treat as nothing saved
  }
}

function readStoredPreferences(): PortfolioPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  if (sessionPrefs) return sessionPrefs;
  try {
    const legacyTheme = readItem(THEME_STORAGE_KEY);
    const rawPrefs = readItem(PREFS_STORAGE_KEY);
    const deviceIsDark = !!window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    const cacheKey = `${legacyTheme ?? ""}|${rawPrefs ?? ""}|${deviceIsDark ? "dark" : ""}`;
    if (cacheKey === cachedPrefsKey) {
      return cachedPrefsValue;
    }

    let parsed: Partial<PortfolioPreferences> = {};
    if (rawPrefs) {
      const json = JSON.parse(rawPrefs) as Partial<PortfolioPreferences>;
      if (json && typeof json === "object") {
        parsed = json;
      }
    }

    // A saved choice wins; with none, a device set to dark starts dark.
    const savedTheme: PortfolioTheme | null =
      parsed.baseTheme === "charcoal" || parsed.baseTheme === "editorial"
        ? parsed.baseTheme
        : legacyTheme === "charcoal" || legacyTheme === "editorial"
          ? legacyTheme
          : null;
    const baseTheme: PortfolioTheme =
      savedTheme ?? (deviceIsDark ? "charcoal" : "editorial");

    const next: PortfolioPreferences = {
      presetId: parsed.presetId ?? (baseTheme === "charcoal" ? "charcoal" : "editorial"),
      baseTheme,
      // The old default coral was saved with preferences; move it to the readable one.
      accent:
        typeof parsed.accent === "string" && normalizeHex(parsed.accent) !== "#D94E34"
          ? normalizeHex(parsed.accent, baseTheme === "charcoal" ? "#E7644C" : "#BB3D26")
          : baseTheme === "charcoal"
            ? "#E7644C"
            : "#BB3D26",
      radius:
        parsed.radius === "sharp" || parsed.radius === "round" ? parsed.radius : "soft",
      fontSize:
        parsed.fontSize === "S" || parsed.fontSize === "L" ? parsed.fontSize : "M",
      reduceMotion: Boolean(parsed.reduceMotion),
      highContrast: Boolean(parsed.highContrast),
      focusHighlight: Boolean(parsed.focusHighlight),
    };

    cachedPrefsKey = cacheKey;
    cachedPrefsValue = next;
    return cachedPrefsValue;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function writeStoredPreferences(next: PortfolioPreferences): void {
  if (typeof window === "undefined") return;
  try {
    // The preferences key decides; the old theme key is only a courtesy copy.
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
    sessionPrefs = null;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next.baseTheme);
    } catch {
      // Ignore: the preferences key already holds the choice.
    }
  } catch {
    // Storage is blocked (private mode / quota): keep the choice for this visit only.
    sessionPrefs = next;
  }
  window.dispatchEvent(new Event(PREFS_CHANGE_EVENT));
}

function applyPreferencesToDOM(prefs: PortfolioPreferences): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  if (prefs.baseTheme === "charcoal") {
    root.setAttribute("data-theme", "charcoal");
  } else {
    root.removeAttribute("data-theme");
  }

  if (prefs.highContrast) {
    root.setAttribute("data-contrast", "high");
  } else {
    root.removeAttribute("data-contrast");
  }

  if (prefs.focusHighlight) {
    root.setAttribute("data-focus-highlight", "on");
  } else {
    root.removeAttribute("data-focus-highlight");
  }

  if (prefs.reduceMotion) {
    root.setAttribute("data-reduce-motion", "true");
  } else {
    root.removeAttribute("data-reduce-motion");
  }

  if (prefs.fontSize !== "M") {
    root.setAttribute("data-font-scale", prefs.fontSize);
  } else {
    root.removeAttribute("data-font-scale");
  }

  if (prefs.radius !== "soft") {
    root.setAttribute("data-radius", prefs.radius);
  } else {
    root.removeAttribute("data-radius");
  }

  // Phone browser bars follow the page colour.
  const barColor = prefs.baseTheme === "charcoal" ? "#0B0C10" : "#FAF9F6";
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", barColor));

  const preset = findThemePreset(prefs.presetId);
  if (prefs.presetId === "editorial" || prefs.presetId === "charcoal") {
    root.style.removeProperty("--accent");
    root.style.removeProperty("--accent-hover");
    root.style.removeProperty("--accent-soft");
    root.style.removeProperty("--focus-ring");
  } else {
    const accent = normalizeHex(prefs.accent, "#BB3D26");
    const hover =
      preset?.accentHover ?? shadeHex(accent, prefs.baseTheme === "charcoal" ? 0.14 : -0.14);
    const soft =
      preset?.accentSoft ??
      (prefs.baseTheme === "charcoal" ? hexToRgba(accent, 0.18) : shadeHex(accent, 0.88));
    root.style.setProperty("--accent", accent);
    root.style.setProperty("--accent-hover", hover);
    root.style.setProperty("--accent-soft", soft);
    root.style.setProperty("--focus-ring", accent);
  }
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    target.isContentEditable
  );
}

export function PortfolioProviders({ children }: { children: React.ReactNode }) {
  const preferences = useSyncExternalStore<PortfolioPreferences>(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      window.addEventListener(PREFS_CHANGE_EVENT, onStoreChange);
      window.addEventListener("storage", onStoreChange);
      return () => {
        window.removeEventListener(PREFS_CHANGE_EVENT, onStoreChange);
        window.removeEventListener("storage", onStoreChange);
      };
    },
    readStoredPreferences,
    () => DEFAULT_PREFERENCES,
  );

  const theme: PortfolioTheme = preferences.baseTheme;

  const soundEnabled = useSyncExternalStore<boolean>(
    (onStoreChange) => soundEngine.subscribe(onStoreChange),
    () => soundEngine.isEnabled,
    () => false,
  );

  const router = useRouter();
  const [paletteOpen, setPaletteOpenState] = useState(false);
  const [assistantOpen, setAssistantOpenState] = useState(false);
  const [shortcutsOpen, setShortcutsOpenState] = useState(false);
  const [themeStudioOpen, setThemeStudioOpenState] = useState(false);

  useEffect(() => {
    applyPreferencesToDOM(preferences);
  }, [preferences]);

  useEffect(() => {
    soundEngine.restore();
  }, []);

  const updatePreferences = useCallback((patch: Partial<PortfolioPreferences>) => {
    const current = readStoredPreferences();
    const next: PortfolioPreferences = {
      ...current,
      ...patch,
      accent: patch.accent ? normalizeHex(patch.accent, current.accent) : current.accent,
    };
    writeStoredPreferences(next);
  }, []);

  const applyPreset = useCallback((presetId: Exclude<ThemePresetId, "custom">) => {
    const preset = findThemePreset(presetId);
    if (!preset) return;
    const current = readStoredPreferences();
    writeStoredPreferences({
      ...current,
      presetId: preset.id,
      baseTheme: preset.baseTheme,
      accent: preset.accent,
    });
    soundEngine.play("confirm");
  }, []);

  const resetPreferences = useCallback(() => {
    writeStoredPreferences(DEFAULT_PREFERENCES);
    soundEngine.play("tick");
  }, []);

  const toggleTheme = useCallback(() => {
    // Read inside the update: a view transition may run it a frame later, and
    // two quick presses must still flip the theme twice.
    runThemeChange(() => {
      const current = readStoredPreferences();
      const nextBase: PortfolioTheme = current.baseTheme === "editorial" ? "charcoal" : "editorial";
      const keepDefaultIds = current.presetId === "editorial" || current.presetId === "charcoal";
      const nextPresetId: ThemePresetId = keepDefaultIds ? nextBase : current.presetId;
      const nextAccent = keepDefaultIds
        ? nextBase === "charcoal"
          ? "#E7644C"
          : "#BB3D26"
        : current.accent;
      const next: PortfolioPreferences = {
        ...current,
        presetId: nextPresetId,
        baseTheme: nextBase,
        accent: nextAccent,
      };
      writeStoredPreferences(next);
      // The page must show the new theme before the transition takes its picture.
      applyPreferencesToDOM(next);
    });
    soundEngine.play("tick");
  }, []);

  const toggleSound = useCallback(() => {
    soundEngine.toggle();
  }, []);

  const playSound = useCallback((effect: SoundEffect) => {
    soundEngine.play(effect);
  }, []);

  const setPaletteOpen = useCallback((open: boolean) => {
    setPaletteOpenState(open);
    if (open) {
      setAssistantOpenState(false);
      setShortcutsOpenState(false);
      setThemeStudioOpenState(false);
    }
    soundEngine.play(open ? "open" : "close");
  }, []);

  const setAssistantOpen = useCallback((open: boolean) => {
    setAssistantOpenState(open);
    if (open) {
      setPaletteOpenState(false);
      setShortcutsOpenState(false);
      setThemeStudioOpenState(false);
    }
    soundEngine.play(open ? "open" : "close");
  }, []);

  const setShortcutsOpen = useCallback((open: boolean) => {
    setShortcutsOpenState(open);
    if (open) {
      setPaletteOpenState(false);
      setAssistantOpenState(false);
      setThemeStudioOpenState(false);
    }
    soundEngine.play(open ? "open" : "close");
  }, []);

  const setThemeStudioOpen = useCallback((open: boolean) => {
    setThemeStudioOpenState(open);
    if (open) {
      setPaletteOpenState(false);
      setAssistantOpenState(false);
      setShortcutsOpenState(false);
    }
    soundEngine.play(open ? "open" : "close");
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(!paletteOpen);
        return;
      }

      if (event.key === "Escape") {
        if (themeStudioOpen) {
          event.preventDefault();
          setThemeStudioOpen(false);
        } else if (shortcutsOpen) {
          event.preventDefault();
          setShortcutsOpen(false);
        } else if (paletteOpen) {
          event.preventDefault();
          setPaletteOpen(false);
        } else if (assistantOpen) {
          event.preventDefault();
          setAssistantOpen(false);
        }
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey || isEditableElement(event.target)) {
        return;
      }

      if (event.key === "?") {
        event.preventDefault();
        setShortcutsOpen(!shortcutsOpen);
        return;
      }

      if (paletteOpen || assistantOpen || shortcutsOpen || themeStudioOpen) return;

      const lower = event.key.toLowerCase();
      if (event.key === "/") {
        event.preventDefault();
        setPaletteOpen(true);
      } else if (lower === "n") {
        event.preventDefault();
        setAssistantOpen(true);
      } else if (lower === "t" && event.shiftKey) {
        event.preventDefault();
        setThemeStudioOpen(true);
      } else if (lower === "t") {
        event.preventDefault();
        toggleTheme();
      } else if (lower === "g") {
        event.preventDefault();
        soundEngine.play("open");
        router.push("/games/");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    assistantOpen,
    paletteOpen,
    router,
    setAssistantOpen,
    setPaletteOpen,
    setShortcutsOpen,
    setThemeStudioOpen,
    shortcutsOpen,
    themeStudioOpen,
    toggleTheme,
  ]);

  return (
    <LazyMotion features={loadMotionFeatures}>
      <MotionConfig reducedMotion={preferences.reduceMotion ? "always" : "user"}>
        <PortfolioUIContext.Provider
          value={{
            theme,
            toggleTheme,
            preferences,
            updatePreferences,
            applyPreset,
            resetPreferences,
            soundEnabled,
            toggleSound,
            playSound,
            paletteOpen,
            setPaletteOpen,
            assistantOpen,
            setAssistantOpen,
            shortcutsOpen,
            setShortcutsOpen,
            themeStudioOpen,
            setThemeStudioOpen,
          }}
        >
          {children}
        </PortfolioUIContext.Provider>
      </MotionConfig>
    </LazyMotion>
  );
}

export function useOptionalPortfolioUI(): PortfolioUIContextValue | null {
  return useContext(PortfolioUIContext);
}

export function usePortfolioUI() {
  const ctx = useContext(PortfolioUIContext);
  if (!ctx) {
    throw new Error("usePortfolioUI must be used within PortfolioProviders");
  }
  return ctx;
}
