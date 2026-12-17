// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  PREFS_STORAGE_KEY,
  THEME_BOOTSTRAP_SCRIPT,
  THEME_STORAGE_KEY,
} from "./themeBootstrap";

const root = document.documentElement;
const run = () => new Function(THEME_BOOTSTRAP_SCRIPT)();
const attrs = () =>
  [
    "data-theme",
    "data-contrast",
    "data-focus-highlight",
    "data-reduce-motion",
    "data-font-scale",
    "data-radius",
  ].map((name) => root.getAttribute(name));

const setDeviceDark = (dark: boolean) => {
  window.matchMedia = ((query: string) =>
    ({ matches: dark && query.includes("dark"), media: query }) as MediaQueryList) as typeof window.matchMedia;
};

afterEach(() => {
  vi.restoreAllMocks();
});

beforeEach(() => {
  setDeviceDark(false);
  window.localStorage.clear();
  for (const name of root.getAttributeNames()) root.removeAttribute(name);
});

describe("theme bootstrap script", () => {
  it("changes nothing when nothing is saved", () => {
    run();
    expect(attrs()).toEqual([null, null, null, null, null, null]);
  });

  it("restores a saved dark theme and display settings", () => {
    window.localStorage.setItem(
      PREFS_STORAGE_KEY,
      JSON.stringify({
        baseTheme: "charcoal",
        highContrast: true,
        focusHighlight: true,
        reduceMotion: true,
        fontSize: "L",
        radius: "sharp",
      }),
    );
    run();
    expect(attrs()).toEqual(["charcoal", "high", "on", "true", "L", "sharp"]);
  });

  it("keeps the light theme when saved preferences say so, whatever the old key holds", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "charcoal");
    window.localStorage.setItem(
      PREFS_STORAGE_KEY,
      JSON.stringify({ baseTheme: "editorial", fontSize: "M", radius: "soft" }),
    );
    run();
    expect(attrs()).toEqual([null, null, null, null, null, null]);
  });

  it("honours the legacy theme key when no preferences exist", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "charcoal");
    run();
    expect(root.getAttribute("data-theme")).toBe("charcoal");
  });

  it("ignores corrupted storage instead of throwing", () => {
    window.localStorage.setItem(PREFS_STORAGE_KEY, "{not json");
    expect(run).not.toThrow();
    expect(attrs()).toEqual([null, null, null, null, null, null]);
  });

  it("follows a dark device on the first visit", () => {
    setDeviceDark(true);
    run();
    expect(root.getAttribute("data-theme")).toBe("charcoal");
  });

  it("lets a saved light choice win over a dark device", () => {
    setDeviceDark(true);
    window.localStorage.setItem(
      PREFS_STORAGE_KEY,
      JSON.stringify({ baseTheme: "editorial" }),
    );
    run();
    expect(root.hasAttribute("data-theme")).toBe(false);
  });

  it("follows a dark device when saved preferences hold no theme choice", () => {
    setDeviceDark(true);
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify({ fontSize: "L" }));
    run();
    expect(root.getAttribute("data-theme")).toBe("charcoal");
    expect(root.getAttribute("data-font-scale")).toBe("L");
  });

  it("still follows a dark device when storage cannot be read", () => {
    setDeviceDark(true);
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    run();
    expect(root.getAttribute("data-theme")).toBe("charcoal");
  });
});

