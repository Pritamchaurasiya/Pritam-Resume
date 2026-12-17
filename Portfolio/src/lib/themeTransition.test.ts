// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { runThemeChange } from "./themeTransition";

// Newer DOM typings declare startViewTransition as always present, so the tests
// reach it through a loose record.
const doc = document as unknown as Record<string, unknown>;

afterEach(() => {
  delete doc.startViewTransition;
  document.documentElement.removeAttribute("data-reduce-motion");
  document.documentElement.removeAttribute("data-theme-switching");
  vi.restoreAllMocks();
});

describe("runThemeChange", () => {
  it("applies the change at once when view transitions are missing", () => {
    const update = vi.fn();
    runThemeChange(update);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("skips the transition when the visitor asked for less motion", () => {
    const start = vi.fn();
    doc.startViewTransition = start;
    document.documentElement.setAttribute("data-reduce-motion", "true");
    const update = vi.fn();
    runThemeChange(update);
    expect(update).toHaveBeenCalledTimes(1);
    expect(start).not.toHaveBeenCalled();
  });

  it("hands the change to the view transition and clears its marker afterwards", async () => {
    let finish: () => void = () => {};
    const finished = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const update = vi.fn();
    const start = vi.fn((callback: () => void) => {
      callback();
      return { ready: Promise.reject(new Error("skipped")), finished };
    });
    doc.startViewTransition = start;
    runThemeChange(update);
    expect(start).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
    expect(document.documentElement.getAttribute("data-theme-switching")).toBe(
      "true",
    );
    finish();
    await finished;
    await Promise.resolve();
    expect(document.documentElement.hasAttribute("data-theme-switching")).toBe(
      false,
    );
  });

  it("still changes the theme if starting the transition throws", () => {
    doc.startViewTransition = () => {
      throw new Error("not allowed");
    };
    const update = vi.fn();
    runThemeChange(update);
    expect(update).toHaveBeenCalledTimes(1);
    expect(document.documentElement.hasAttribute("data-theme-switching")).toBe(
      false,
    );
  });
});
