// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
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

beforeEach(() => {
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
});
