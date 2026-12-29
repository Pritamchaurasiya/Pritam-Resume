// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { CommandPalette } from "@/components/CommandPalette";
import { PortfolioProviders } from "@/components/providers/PortfolioProviders";

const mockPush = vi.fn();
const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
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
  mockReplace.mockClear();
});

const openPalette = (key: "ctrlKey" | "metaKey" = "ctrlKey") => {
  act(() => {
    fireEvent.keyDown(document.body, { key: "k", [key]: true });
  });
};

const options = () => screen.queryAllByRole("option");
const selectedIdx = () =>
  options().findIndex((el) => el.getAttribute("aria-selected") === "true");

describe("CommandPalette", () => {
  it("renders all commands when open", () => {
    render(<PortfolioProviders><CommandPalette /></PortfolioProviders>);
    openPalette();
    const dialog = screen.getByRole("dialog", { name: "Command palette" });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    // The palette ships 24 commands across Navigate, Connect, Actions, Preferences.
    // Note: each option's accessible name appends its hint (e.g. "Go to Home /").
    const labels = options().map((o) => o.textContent ?? "");
    expect(labels).toHaveLength(24);
    expect(labels).toEqual(
      expect.arrayContaining([
        expect.stringContaining("Go to Home"),
        expect.stringContaining("Open Work"),
        expect.stringContaining("Open Blog"),
        expect.stringContaining("Open Letter"),
        expect.stringContaining("Open Now"),
        expect.stringContaining("Open Uses"),
        expect.stringContaining("Open Notes"),
        expect.stringContaining("Open Playground"),
        expect.stringContaining("Open About"),
        expect.stringContaining("Open Résumé"),
        expect.stringContaining("Open QR & Share Studio"),
        expect.stringContaining("Open Contact"),
        expect.stringContaining("Request a WhatsApp reply"),
        expect.stringContaining("Open Games Arcade"),
        expect.stringContaining("View GitHub"),
        expect.stringContaining("View LinkedIn"),
        expect.stringContaining("Copy email"),
        expect.stringContaining("Open Portfolio Guide"),
        expect.stringContaining("Keyboard shortcuts"),
        expect.stringContaining("Toggle theme"),
        expect.stringContaining("Open Theme Studio"),
        expect.stringContaining("UI sounds"),
      ]),
    );
  });

  it("filters commands by label, keywords, and group", () => {
    render(<PortfolioProviders><CommandPalette /></PortfolioProviders>);
    openPalette();
    expect(options()).toHaveLength(24);

    const input = screen.getByLabelText("Search commands");
    act(() => {
      fireEvent.change(input, { target: { value: "github" } });
    });
    expect(options()).toHaveLength(1);
    expect(options()[0]).toHaveTextContent("View GitHub");

    act(() => {
      fireEvent.change(input, { target: { value: "navigate" } });
    });
    expect(options()).toHaveLength(15);

    act(() => {
      fireEvent.change(input, { target: { value: "preferences" } });
    });
    expect(options()).toHaveLength(3);

    act(() => {
      fireEvent.change(input, { target: { value: "zzz-no-match" } });
    });
    expect(options()).toHaveLength(0);
    expect(screen.getByText("No matching commands found.")).toBeInTheDocument();
  });

  it("navigates with ArrowDown and ArrowUp with wrapping", () => {
    render(<PortfolioProviders><CommandPalette /></PortfolioProviders>);
    openPalette();
    expect(options()).toHaveLength(24);
    expect(selectedIdx()).toBe(0);
    const input = screen.getByLabelText("Search commands");

    act(() => {
      fireEvent.keyDown(input, { key: "ArrowDown" });
    });
    expect(selectedIdx()).toBe(1);

    act(() => {
      fireEvent.keyDown(input, { key: "ArrowUp" });
    });
    expect(selectedIdx()).toBe(0);

    // Wrapping: ArrowDown past the last option returns to the first.
    for (let i = 0; i < options().length; i++) {
      act(() => {
        fireEvent.keyDown(input, { key: "ArrowDown" });
      });
    }
    expect(selectedIdx()).toBe(0);
  });

  it("selects the active item on Enter and invokes the router", () => {
    render(<PortfolioProviders><CommandPalette /></PortfolioProviders>);
    openPalette();
    const input = screen.getByLabelText("Search commands");
    act(() => {
      fireEvent.keyDown(input, { key: "ArrowDown" });
    });
    // index 1 is "Open Work"
    act(() => {
      fireEvent.keyDown(input, { key: "Enter" });
    });
    expect(mockPush).toHaveBeenCalledWith("/work/");
  });

  it("closes the palette on Escape", () => {
    render(<PortfolioProviders><CommandPalette /></PortfolioProviders>);
    openPalette();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    act(() => {
      fireEvent.keyDown(document.body, { key: "Escape" });
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens the palette with Ctrl/Cmd+K via provider context", () => {
    render(<PortfolioProviders><CommandPalette /></PortfolioProviders>);
    expect(screen.queryByRole("dialog")).toBeNull();

    openPalette("ctrlKey");
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // Cmd+K also toggles (closes when already open).
    openPalette("metaKey");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("focuses the input on open and restores focus on close", async () => {
    render(<PortfolioProviders><CommandPalette /></PortfolioProviders>);
    const previouslyFocused = document.activeElement;

    openPalette();
    await new Promise((resolve) => setTimeout(resolve, 60));

    const input = screen.getByLabelText("Search commands");
    expect(document.activeElement).toBe(input);

    act(() => {
      fireEvent.keyDown(document.body, { key: "Escape" });
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(previouslyFocused);
  });
});
