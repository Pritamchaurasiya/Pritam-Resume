// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PortfolioProviders } from "@/components/providers/PortfolioProviders";
import { ThemeStudioPanel } from "@/components/layout/ThemeStudioPanel";
import { ThemeStudioDialog } from "@/components/layout/ThemeStudioDialog";
import { NotesAccordion } from "@/components/notes/NotesAccordion";
import { PlaygroundTools } from "@/components/playground/PlaygroundTools";
import { ContactFAQ } from "@/components/contact/ContactFAQ";
import { ContactForm } from "@/components/contact/ContactForm";
import { PiRushGame, getPiRushRank } from "@/components/games/PiRushGame";
import { portfolio } from "@/data/portfolio";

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

vi.mock("@/components/SmoothScrollProvider", () => ({
  useSmoothScroll: () => ({
    scrollTo: vi.fn(),
    pauseScroll: vi.fn(),
    resumeScroll: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.removeAttribute("data-contrast");
  document.documentElement.removeAttribute("data-focus-highlight");
  document.documentElement.removeAttribute("data-reduce-motion");
  document.documentElement.removeAttribute("data-font-scale");
  document.documentElement.removeAttribute("data-radius");
  document.documentElement.style.removeProperty("--accent");
  document.documentElement.style.removeProperty("--accent-hover");
  document.documentElement.style.removeProperty("--accent-soft");
  document.documentElement.style.removeProperty("--focus-ring");
});

describe("Unified portfolio features", () => {
  it("applies Theme Studio presets, radius, contrast, and Shift+T modal toggle", () => {
    render(
      <PortfolioProviders>
        <ThemeStudioPanel />
        <ThemeStudioDialog />
      </PortfolioProviders>,
    );

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Ocean Teal/i }));
    });
    expect(document.documentElement.style.getPropertyValue("--accent").toUpperCase()).toBe("#0F766E");
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Midnight Ink \+ Ocean Blue/i }));
    });
    expect(document.documentElement.getAttribute("data-theme")).toBe("charcoal");

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "sharp" }));
      fireEvent.click(screen.getByLabelText("High contrast borders & secondary copy"));
    });
    expect(document.documentElement.getAttribute("data-radius")).toBe("sharp");
    expect(document.documentElement.getAttribute("data-contrast")).toBe("high");

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Reset default/i }));
    });
    expect(document.documentElement.getAttribute("data-radius")).toBeNull();
    expect(document.documentElement.getAttribute("data-contrast")).toBeNull();

    act(() => {
      fireEvent.keyDown(document.body, { key: "T", shiftKey: true });
    });
    expect(screen.getByRole("dialog", { name: "Theme Studio" })).toBeInTheDocument();
  });

  it("toggles NotesAccordion items and expand/collapse all", () => {
    render(<NotesAccordion notes={portfolio.notes} />);
    const firstBtn = screen.getByRole("button", {
      name: new RegExp(portfolio.notes[0]!.title, "i"),
    });
    expect(firstBtn).toHaveAttribute("aria-expanded", "true");

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Expand all/i }));
    });
    expect(screen.getByRole("button", { name: /Collapse all/i })).toBeInTheDocument();
  });

  it("runs PlaygroundTools (Unit Converter, Contrast Checker, JSON Formatter)", () => {
    render(
      <PortfolioProviders>
        <PlaygroundTools />
      </PortfolioProviders>,
    );

    act(() => {
      fireEvent.change(screen.getByLabelText("Input value"), { target: { value: "32" } });
    });
    expect(screen.getByText("2.000 rem")).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Format & Validate/i }));
    });
    expect(screen.getByText(/Valid JSON/i)).toBeInTheDocument();

    act(() => {
      fireEvent.change(screen.getByLabelText("JSON input"), { target: { value: "{bad" } });
      fireEvent.click(screen.getByRole("button", { name: /Format & Validate/i }));
    });
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("supports ContactForm scope controls, local draft saving, and ContactFAQ accordion", () => {
    render(
      <PortfolioProviders>
        <ContactForm showScopeControls />
        <ContactFAQ items={portfolio.contactFaq} />
      </PortfolioProviders>,
    );

    act(() => {
      fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Pritam Reviewer" } });
      fireEvent.change(screen.getByLabelText("Email"), { target: { value: "reviewer@example.com" } });
      fireEvent.change(screen.getByLabelText("Message"), {
        target: { value: "Interested in collaborating on web architecture." },
      });
      fireEvent.click(screen.getByRole("button", { name: /Save draft locally/i }));
    });

    expect(screen.getByText(/Saved Browser Drafts \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Common questions, answered honestly/i)).toBeInTheDocument();
  });

  it("starts Pi Rush brain arcade and computes ranks cleanly", () => {
    expect(getPiRushRank(1200)).toBe("Pi Legend");
    expect(getPiRushRank(700)).toBe("Master");
    expect(getPiRushRank(350)).toBe("Pro");
    expect(getPiRushRank(100)).toBe("Rookie");

    render(
      <PortfolioProviders>
        <PiRushGame />
      </PortfolioProviders>,
    );

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Play Today's Challenge/i }));
    });
    expect(screen.getByText(/Quick Math/i)).toBeInTheDocument();
    expect(screen.getByText(/Streak 0/i)).toBeInTheDocument();
  });
});
