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
    const ready = Promise.reject(new Error("skipped"));
    ready.catch(() => {});
    const start = vi.fn((callback: () => void) => {
      callback();
      return { ready, finished };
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

  it("keeps the marker until the newest of two overlapping changes finishes", async () => {
    const finishers: Array<() => void> = [];
    doc.startViewTransition = () => {
      let resolve: () => void = () => {};
      const finished = new Promise<void>((r) => {
        resolve = r;
      });
      finishers.push(resolve);
      return { ready: Promise.resolve(), finished };
    };
    runThemeChange(() => {});
    runThemeChange(() => {});
    finishers[0]?.();
    await Promise.resolve();
    await Promise.resolve();
    expect(document.documentElement.getAttribute("data-theme-switching")).toBe(
      "true",
    );
    finishers[1]?.();
    await Promise.resolve();
    await Promise.resolve();
    expect(document.documentElement.hasAttribute("data-theme-switching")).toBe(
      false,
    );
  });

  it("does not reuse an old pointer press as the reveal origin", async () => {
    window.dispatchEvent(
      new MouseEvent("pointerdown", { clientX: 11, clientY: 22 }),
    );
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 60_000);
    const animate = vi.fn();
    document.documentElement.animate = animate;
    doc.startViewTransition = () => ({
      ready: Promise.resolve(),
      finished: Promise.resolve(),
    });
    runThemeChange(() => {});
    await Promise.resolve();
    await Promise.resolve();
    const frames = animate.mock.calls[0]?.[0] as { clipPath: string[] };
    expect(frames.clipPath[0]).not.toContain("11px 22px");
  });

  it("observes a rejected update callback instead of leaving it unhandled", async () => {
    const failed = Promise.reject(new Error("update failed"));
    doc.startViewTransition = () => ({
      ready: Promise.resolve(),
      finished: Promise.resolve(),
      updateCallbackDone: failed,
    });
    runThemeChange(() => {});
    await expect(failed).rejects.toThrow("update failed");
  });
});

