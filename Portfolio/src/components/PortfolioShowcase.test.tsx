// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LazyMotion, MotionConfig, domMax } from "motion/react";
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
  useOptionalPortfolioUI: () => null,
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

  it("explains a wrong answer and resets the next question", () => {
    render(<ReelShowcase />);
    fireEvent.click(screen.getByRole("button", {name:"Stack"}));
    expect(screen.getByRole("status")).toHaveTextContent("Answer: Queue");
    fireEvent.click(screen.getByRole("button",{name:"Next question"}));
    expect(screen.getByRole("button",{name:"GET"})).toBeEnabled();
  });

  it("supports keyboard selection and early taps in the arcade demo", () => {
    render(<ReelShowcase />);
    fireEvent.keyDown(screen.getByRole("tab",{name:"LearningHub"}),{key:"ArrowLeft"});
    expect(screen.getByRole("tab",{name:"Arcade"})).toHaveFocus();
    fireEvent.click(screen.getByRole("button",{name:"Start"}));
    fireEvent.click(screen.getByRole("button",{name:"Wait…"}));
    expect(screen.getByRole("status")).toHaveTextContent("Too early");
  });

  it("switches preview tabs in ReelShowcase cleanly", async () => {
    render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="always">
          <ReelShowcase />
        </MotionConfig>
      </LazyMotion>,
    );
    expect(screen.getByText("Which data structure is first in, first out?")).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "Backend" }));
    });
    await waitFor(() => {
      expect(
        screen.getByText("GET /readyz/"),
      ).toBeInTheDocument();
    });
  });

  it("opens ProjectModal from WorkCarousel + button and closes on Escape", async () => {
    render(
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion="always">
          <WorkCarousel projects={portfolio.projects} />
        </MotionConfig>
      </LazyMotion>,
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
