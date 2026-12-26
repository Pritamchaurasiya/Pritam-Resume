import { describe, expect, it, vi } from "vitest";
import {
  readArcadeAlias,
  readHighScore,
  updateHighScore,
  writeArcadeAlias,
} from "@/lib/scores";

describe("local high score and alias helpers", () => {
  it("returns defaults gracefully when window is undefined (SSR)", () => {
    expect(readHighScore("pritam_test_key")).toBeNull();
    expect(readArcadeAlias()).toBe("Player");
  });

  it("persists and sanitizes arcade player alias up to 32 characters", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
      },
      dispatchEvent: vi.fn(),
    });
    try {
      expect(writeArcadeAlias("   ")).toBe("Player");
      expect(writeArcadeAlias("  Pritam Dev  ")).toBe("Pritam Dev");
      expect(readArcadeAlias()).toBe("Pritam Dev");
      expect(writeArcadeAlias("A".repeat(48)).length).toBe(32);
    } finally {
      vi.unstubAllGlobals();
    }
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
