// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PortfolioProviders,
  usePortfolioUI,
} from "@/components/providers/PortfolioProviders";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

function Probe() {
  const { theme, toggleTheme } = usePortfolioUI();
  return (
    <button type="button" onClick={toggleTheme}>
      theme:{theme}
    </button>
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

describe("theme toggle", () => {
  it("switches the page and the React state together", () => {
    render(
      <PortfolioProviders>
        <Probe />
      </PortfolioProviders>,
    );
    expect(screen.getByRole("button")).toHaveTextContent("theme:editorial");
    act(() => {
      fireEvent.click(screen.getByRole("button"));
    });
    expect(screen.getByRole("button")).toHaveTextContent("theme:charcoal");
    expect(document.documentElement).toHaveAttribute("data-theme", "charcoal");
    expect(window.localStorage.getItem("pritam_portfolio_theme")).toBe("charcoal");
  });

  it("keeps the page and the React state in step when storage refuses the save", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    render(
      <PortfolioProviders>
        <Probe />
      </PortfolioProviders>,
    );
    act(() => {
      fireEvent.click(screen.getByRole("button"));
    });
    expect(document.documentElement).toHaveAttribute("data-theme", "charcoal");
    expect(screen.getByRole("button")).toHaveTextContent("theme:charcoal");
    // Leave no in-memory choice behind for the tests that follow.
    vi.restoreAllMocks();
    act(() => {
      fireEvent.click(screen.getByRole("button"));
    });
    expect(screen.getByRole("button")).toHaveTextContent("theme:editorial");
  });

  it("starts dark on a dark device until the visitor chooses otherwise", () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) =>
      ({
        matches: query.includes("prefers-color-scheme: dark"),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList) as typeof window.matchMedia;
    try {
      render(
        <PortfolioProviders>
          <Probe />
        </PortfolioProviders>,
      );
      expect(screen.getByRole("button")).toHaveTextContent("theme:charcoal");
      act(() => {
        fireEvent.click(screen.getByRole("button"));
      });
      expect(screen.getByRole("button")).toHaveTextContent("theme:editorial");
      expect(window.localStorage.getItem("pritam_portfolio_theme")).toBe("editorial");
    } finally {
      window.matchMedia = original;
    }
  });

  it("still starts dark on a dark device when storage cannot be read", () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) =>
      ({
        matches: query.includes("prefers-color-scheme: dark"),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList) as typeof window.matchMedia;
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    try {
      render(
        <PortfolioProviders>
          <Probe />
        </PortfolioProviders>,
      );
      expect(screen.getByRole("button")).toHaveTextContent("theme:charcoal");
    } finally {
      window.matchMedia = original;
    }
  });
});

