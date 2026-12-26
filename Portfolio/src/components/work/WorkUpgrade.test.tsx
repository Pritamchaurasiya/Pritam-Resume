// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LazyMotion, MotionConfig, domMax } from "motion/react";
import { PortfolioProviders } from "@/components/providers/PortfolioProviders";
import { FeaturedCaseStudy } from "@/components/work/FeaturedCaseStudy";
import { WorkCatalog } from "@/components/WorkCatalog";
import { getFeaturedProject, portfolio } from "@/data/portfolio";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/work/",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) =>
    React.createElement("img", {
      src: props.src,
      alt: props.alt,
      width: props.width,
      height: props.height,
    }),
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
  vi.restoreAllMocks();
});

describe("Next-level /work/ showcase components", () => {
  it("switches Interactive System Architecture layers and audit filters in FeaturedCaseStudy", () => {
    render(
      <PortfolioProviders>
        <FeaturedCaseStudy project={getFeaturedProject()} />
      </PortfolioProviders>,
    );

    expect(screen.getByText("Flutter & React Web Clients")).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: /02 · Modular Backend Apps/i }));
    });
    expect(screen.getByText("Django REST & Channels Core")).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Planned" }));
    });
    expect(screen.getByText(/Accessibility and performance audit/i)).toBeInTheDocument();
  });

  it("supports search filtering, empty state reset, and Spec Matrix table mode in WorkCatalog", () => {
    render(
      <PortfolioProviders>
        <LazyMotion features={domMax}>
          <MotionConfig reducedMotion="always">
            <WorkCatalog projects={portfolio.projects} />
          </MotionConfig>
        </LazyMotion>
      </PortfolioProviders>,
    );

    const searchInput = screen.getByLabelText("Search projects by keyword or technology");
    act(() => {
      fireEvent.change(searchInput, { target: { value: "Celery" } });
    });
    expect(screen.getByText(/Showing 2 of 4 documented/i)).toBeInTheDocument();

    act(() => {
      fireEvent.change(searchInput, { target: { value: "nonexistent-stack-xyz" } });
    });
    expect(screen.getByText(/No documented projects match/i)).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    });
    expect(screen.getByText(/Showing 4 of 4 documented/i)).toBeInTheDocument();

    const matrixBtn = screen.getByRole("button", { name: /Spec Matrix/i });
    act(() => {
      fireEvent.click(matrixBtn);
    });
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("Primary Stack")).toBeInTheDocument();
  });
});
