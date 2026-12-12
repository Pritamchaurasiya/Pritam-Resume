// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PortfolioProviders } from "@/components/providers/PortfolioProviders";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { ScrollProgressBar } from "@/components/layout/ScrollProgressBar";
import { PageTransition } from "@/components/layout/PageTransition";
import { ResumeActions } from "@/components/resume/ResumeActions";
import { ResumeInteractiveExperience } from "@/components/resume/ResumeInteractiveExperience";

const mockScrollTo = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/resume/",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/components/SmoothScrollProvider", () => ({
  useSmoothScroll: () => ({
    scrollTo: mockScrollTo,
    pauseScroll: vi.fn(),
    resumeScroll: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  mockScrollTo.mockClear();
  vi.restoreAllMocks();
});

describe("Motion components and interactive web resume", () => {
  it("renders Reveal, RevealGroup, ScrollProgressBar, and PageTransition safely", () => {
    render(
      <PortfolioProviders>
        <ScrollProgressBar />
        <PageTransition>
          <Reveal>
            <p>Reveal content</p>
          </Reveal>
          <RevealGroup>
            <RevealItem>
              <span>Staggered item</span>
            </RevealItem>
          </RevealGroup>
        </PageTransition>
      </PortfolioProviders>,
    );

    expect(screen.getByText("Reveal content")).toBeInTheDocument();
    expect(screen.getByText("Staggered item")).toBeInTheDocument();
  });

  it("supports Copy Markdown CV in ResumeActions alongside Print and Text CV", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(
      <PortfolioProviders>
        <ResumeActions />
      </PortfolioProviders>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Copy Markdown CV/i }));
    });
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("# Pritam Chaurasiya"));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("## Technical Skills"));
    expect(screen.getByText("Copied Markdown CV")).toBeInTheDocument();
  });

  it("supports interactive skill filtering, section jump nav, and A4 Paper Preview toggle on Resume", () => {
    render(
      <PortfolioProviders>
        <ResumeInteractiveExperience />
      </PortfolioProviders>,
    );

    expect(screen.getByRole("heading", { name: "Pritam Chaurasiya" })).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /03 Skills/i }));
    });
    expect(mockScrollTo).toHaveBeenCalledWith("#resume-skills", { offset: -128 });

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Python" }));
    });
    expect(screen.getByRole("status")).toHaveTextContent(/Highlighting skill:\s*Python/i);

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Clear filter/i }));
    });
    expect(screen.queryByRole("status")).toBeNull();

    const previewBtn = screen.getByRole("button", { name: /A4 Paper Preview/i });
    act(() => {
      fireEvent.click(previewBtn);
    });
    expect(previewBtn).toHaveAttribute("aria-pressed", "true");
  });
});
