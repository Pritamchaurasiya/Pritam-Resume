// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LazyMotion, MotionConfig, domMax } from "motion/react";
import { Navbar } from "@/components/Navbar";
import { WorkCatalog } from "@/components/WorkCatalog";
import { ContactForm } from "@/components/contact/ContactForm";
import { ResumeActions } from "@/components/resume/ResumeActions";
import { DeveloperTerminal } from "@/components/colophon/DeveloperTerminal";
import { PortfolioProviders } from "@/components/providers/PortfolioProviders";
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

describe("Core interactive flows", () => {
  it("filters WorkCatalog by category and opens ProjectModal", async () => {
    render(
      <PortfolioProviders>
        <LazyMotion features={domMax}>
          <MotionConfig reducedMotion="always">
            <WorkCatalog projects={portfolio.projects} />
          </MotionConfig>
        </LazyMotion>
      </PortfolioProviders>,
    );

    expect(screen.getByText("LearningHub")).toBeInTheDocument();
    expect(screen.getByText("Browser Arcade & CLI Inspector")).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: /Open source/i }));
    });
    expect(screen.queryByText("Browser Arcade & CLI Inspector")).toBeNull();
    expect(screen.getByText("LearningHub API & Async Core")).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Inspect LearningHub API & Async Core architecture" }));
    });
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    act(() => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("validates ContactForm inputs and opens composed mailto URL when valid", () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);

    render(
      <PortfolioProviders>
        <ContactForm />
      </PortfolioProviders>,
    );

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Compose email draft/i }));
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Please enter your name");

    act(() => {
      fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Aarav" } });
      fireEvent.change(screen.getByLabelText("Email"), { target: { value: "aarav@example.com" } });
      fireEvent.change(screen.getByLabelText("Message"), {
        target: { value: "Let's collaborate on an open-source education tool." },
      });
      fireEvent.click(screen.getByRole("button", { name: /Compose email draft/i }));
    });

    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Opening your email client");
    expect(openSpy).toHaveBeenCalledWith(
      expect.stringContaining(`mailto:${portfolio.contact.email}?subject=`),
      "_blank",
    );
  });

  it("triggers window.print and copies ATS plain-text CV from ResumeActions", async () => {
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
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

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Print \/ Save as PDF/i }));
    });
    expect(printSpy).toHaveBeenCalledTimes(1);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Copy Text CV/i }));
    });
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Pritam Chaurasiya"));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("LearningHub"));
    expect(screen.getByText("Copied Text CV")).toBeInTheDocument();
  });

  it("handles DeveloperTerminal input, Tab autocomplete, history, and clear", () => {
    render(
      <PortfolioProviders>
        <DeveloperTerminal />
      </PortfolioProviders>,
    );

    const input = screen.getByLabelText("Developer terminal command input") as HTMLInputElement;

    act(() => {
      fireEvent.change(input, { target: { value: "lea" } });
      fireEvent.keyDown(input, { key: "Tab" });
    });
    expect(input.value).toBe("learninghub");

    act(() => {
      fireEvent.submit(input.closest("form")!);
    });
    expect(
      screen.getByText(/Live Demo : https:\/\/learninghub-385\.pages\.dev/i),
    ).toBeInTheDocument();

    act(() => {
      fireEvent.keyDown(input, { key: "ArrowUp" });
    });
    expect(input.value).toBe("learninghub");

    act(() => {
      fireEvent.change(input, { target: { value: "clear" } });
      fireEvent.submit(input.closest("form")!);
    });
    expect(screen.getByText(/Terminal cleared/i)).toBeInTheDocument();
  });

  it("opens and closes the mobile navigation menu in Navbar", () => {
    render(
      <PortfolioProviders>
        <Navbar />
      </PortfolioProviders>,
    );

    expect(screen.queryByRole("dialog", { name: "Mobile navigation" })).toBeNull();
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Open navigation menu" }));
    });
    expect(screen.getByRole("dialog", { name: "Mobile navigation" })).toBeInTheDocument();

    act(() => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    expect(screen.queryByRole("dialog", { name: "Mobile navigation" })).toBeNull();
  });
});
