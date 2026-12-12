import { describe, expect, it, vi } from "vitest";
import { readHighScore, updateHighScore } from "@/lib/scores";

describe("local high score helpers", () => {
  it("returns null gracefully when window is undefined (SSR)", () => {
    expect(readHighScore("pritam_test_key")).toBeNull();
  });

  it("handles updateHighScore safely in SSR environment without throwing", () => {
    expect(updateHighScore("pritam_test_key", 250, "lower")).toBe(250);
  });

  it("persists better scores and keeps existing better scores when window/localStorage exist", () => {
    const store = new Map<string, string>();
    const dispatchEvent = vi.fn();

    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
      },
      dispatchEvent,
    });

    try {
      expect(updateHighScore("reaction", 300, "lower")).toBe(300);
      expect(readHighScore("reaction")).toBe(300);
      expect(updateHighScore("reaction", 420, "lower")).toBe(300);
      expect(updateHighScore("reaction", 210, "lower")).toBe(210);

      expect(updateHighScore("orbit", 50, "higher")).toBe(50);
      expect(updateHighScore("orbit", 30, "higher")).toBe(50);
      expect(updateHighScore("orbit", 90, "higher")).toBe(90);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
