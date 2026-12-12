// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MotionConfig } from "framer-motion";
import { IntroParallaxScene } from "@/components/IntroParallaxScene";
import { ReelShowcase } from "@/components/ReelShowcase";
import { WorkCarousel } from "@/components/WorkCarousel";
import { portfolio } from "@/data/portfolio";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) =>
    React.createElement("img", {
      src: props.src,
      alt: props.alt,
      width: props.width,
      height: props.height,
    }),
}));

vi.mock("gsap", () => ({
  default: {
    registerPlugin: vi.fn(),
    context: (fn: () => void) => {
      fn();
      return { revert: vi.fn() };
    },
    matchMedia: () => ({
      add: vi.fn(),
    }),
    timeline: () => ({
      to: vi.fn().mockReturnThis(),
    }),
    to: vi.fn(),
    utils: { toArray: () => [] },
  },
}));

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    update: vi.fn(),
    getAll: () => [],
  },
}));

const mockScrollTo = vi.fn();

vi.mock("@/components/SmoothScrollProvider", () => ({
  useSmoothScroll: () => ({
    scrollTo: mockScrollTo,
    pauseScroll: vi.fn(),
    resumeScroll: vi.fn(),
  }),
}));

vi.mock("@/components/providers/PortfolioProviders", () => ({
  usePortfolioUI: () => ({
    theme: "editorial",
    toggleTheme: vi.fn(),
    soundEnabled: false,
    toggleSound: vi.fn(),
    playSound: vi.fn(),
    paletteOpen: false,
    setPaletteOpen: vi.fn(),
    assistantOpen: false,
    setAssistantOpen: vi.fn(),
    shortcutsOpen: false,
    setShortcutsOpen: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  mockScrollTo.mockClear();
});

describe("Editorial interactive portfolio components", () => {
  it("renders 2.5D intro headline and scrolls to #hero when Skip intro is clicked", () => {
    render(<IntroParallaxScene hasIntroImages={false} />);
    expect(screen.getByText(/there's no chaos in production/i)).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /skip intro/i }));
    });
    expect(mockScrollTo).toHaveBeenCalledWith("#hero", { offset: -64 });
  });

  it("switches preview tabs in ReelShowcase cleanly", async () => {
    render(
      <MotionConfig reducedMotion="always">
        <ReelShowcase />
      </MotionConfig>,
    );
    expect(screen.getByText("From raw problems to verifiable engineering.")).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "LearningHub" }));
    });
    await waitFor(() => {
      expect(
        screen.getByText("Structured courses, ebooks, tests, and AI study support."),
      ).toBeInTheDocument();
    });
  });

  it("opens ProjectModal from WorkCarousel + button and closes on Escape", async () => {
    render(
      <MotionConfig reducedMotion="always">
        <WorkCarousel projects={portfolio.projects} />
      </MotionConfig>,
    );
    expect(screen.getByText("LearningHub")).toBeInTheDocument();
    expect(screen.getByText("LearningHub API & Async Core")).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Open LearningHub details" }));
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "Architecture" }));
    });
    expect(screen.getByText("Architecture Notes")).toBeInTheDocument();

    act(() => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });
});
