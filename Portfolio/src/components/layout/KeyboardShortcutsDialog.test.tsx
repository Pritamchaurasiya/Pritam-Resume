// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KeyboardShortcutsDialog } from "@/components/layout/KeyboardShortcutsDialog";
import { CommandPalette } from "@/components/CommandPalette";
import { PortfolioProviders } from "@/components/providers/PortfolioProviders";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  cleanup();
  mockPush.mockClear();
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

describe("Global keyboard shortcuts", () => {
  it("opens and closes the Keyboard Shortcuts dialog with ? and Escape", () => {
    render(
      <PortfolioProviders>
        <KeyboardShortcutsDialog />
      </PortfolioProviders>,
    );

    expect(screen.queryByRole("dialog", { name: "Keyboard shortcuts" })).toBeNull();

    act(() => {
      fireEvent.keyDown(document.body, { key: "?" });
    });

    const dialog = screen.getByRole("dialog", { name: "Keyboard shortcuts" });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");

    act(() => {
      fireEvent.keyDown(document.body, { key: "Escape" });
    });
    expect(screen.queryByRole("dialog", { name: "Keyboard shortcuts" })).toBeNull();
  });

  it("opens Command Palette with /, toggles theme with T, and navigates to Games with G", () => {
    render(
      <PortfolioProviders>
        <CommandPalette />
      </PortfolioProviders>,
    );

    act(() => {
      fireEvent.keyDown(document.body, { key: "t" });
    });
    expect(document.documentElement.getAttribute("data-theme")).toBe("charcoal");

    act(() => {
      fireEvent.keyDown(document.body, { key: "g" });
    });
    expect(mockPush).toHaveBeenCalledWith("/games/");

    act(() => {
      fireEvent.keyDown(document.body, { key: "/" });
    });
    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeInTheDocument();
  });

  it("ignores single-key shortcuts when focused inside an input", () => {
    render(
      <PortfolioProviders>
        <KeyboardShortcutsDialog />
        <input aria-label="Test input" />
      </PortfolioProviders>,
    );

    const input = screen.getByLabelText("Test input");
    act(() => {
      fireEvent.keyDown(input, { key: "?" });
    });
    expect(screen.queryByRole("dialog", { name: "Keyboard shortcuts" })).toBeNull();
  });
});
