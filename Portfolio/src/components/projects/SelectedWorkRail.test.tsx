// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import type { Project } from "@/types/portfolio";
import { SelectedWorkRail } from "@/components/projects/SelectedWorkRail";

const mockPlaySound = vi.fn();

vi.mock("@/components/providers/PortfolioProviders", () => ({
  usePortfolioUI: vi.fn(() => ({
    playSound: mockPlaySound,
    theme: "editorial",
    toggleTheme: vi.fn(),
    soundEnabled: false,
    toggleSound: vi.fn(),
    paletteOpen: false,
    setPaletteOpen: vi.fn(),
    assistantOpen: false,
    setAssistantOpen: vi.fn(),
    shortcutsOpen: false,
    setShortcutsOpen: vi.fn(),
  })),
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) =>
    React.createElement("img", {
      src: props.src,
      alt: props.alt,
      width: props.width,
      height: props.height,
      "data-testid": "mock-image",
    }),
}));

afterEach(() => {
  cleanup();
  mockPlaySound.mockClear();
});

const project: Project = {
  id: "learninghub",
  slug: "learninghub",
  title: "LearningHub",
  tagline: "E-learning platform & AI-assisted study workspace",
  description: "An e-learning platform project exploring structured learning.",
  longDescription: "A longer description of the LearningHub project.",
  category: "product",
  status: "in-progress",
  statusLabel: "In progress — verified from repository",
  technologies: ["Django REST Framework", "React", "PostgreSQL"],
  liveUrl: "https://learninghub-385.pages.dev",
  githubUrl: "https://github.com/Pritamchaurasiya/Learning_Hub",
  image: "/images/learninghub-preview.svg",
  imageAlt: "Editorial interface preview for LearningHub platform",
  highlights: { implemented: ["one"], inProgress: ["two"], planned: ["three"] },
  architectureNotes: ["note"],
};

const getRail = (container: HTMLElement) =>
  container.querySelector<HTMLElement>(
    '[aria-label="Selected work projects rail — drag or swipe horizontally to browse cards, use arrow keys to step"]',
  )!;

describe("SelectedWorkRail", () => {
  it("renders project cards from props", () => {
    render(<SelectedWorkRail projects={[project]} />);
    expect(screen.getByText("LearningHub")).toBeInTheDocument();
    expect(screen.getByText("product")).toBeInTheDocument();
    expect(screen.getByText("In progress — verified from repository")).toBeInTheDocument();
    expect(screen.getByText("Django REST Framework")).toBeInTheDocument();
    expect(screen.getByText("Live demo")).toBeInTheDocument();
    expect(screen.getByText("GitHub")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Inspect LearningHub details" })).toBeInTheDocument();
  });

  it('shows the "Next build" placeholder card when projects are provided', () => {
    render(<SelectedWorkRail projects={[project]} />);
    expect(screen.getByText("Data-driven slot · Next build")).toBeInTheDocument();
    expect(screen.getByText("More real projects added as shipped.")).toBeInTheDocument();
  });

  it("steps the rail with ArrowRight and ArrowLeft", () => {
    const { container } = render(<SelectedWorkRail projects={[project]} />);
    const rail = getRail(container);
    rail.scrollBy = vi.fn();
    fireEvent.keyDown(rail, { key: "ArrowRight" });
    expect(mockPlaySound).toHaveBeenCalledWith("tick");
    expect(rail.scrollBy).toHaveBeenCalled();
    fireEvent.keyDown(rail, { key: "ArrowLeft" });
    expect(mockPlaySound).toHaveBeenCalledWith("tick");
  });

  it("handles mouse drag", () => {
    const { container } = render(<SelectedWorkRail projects={[project]} />);
    const rail = getRail(container);
    fireEvent.pointerDown(rail, { pointerType: "mouse", button: 0, clientX: 100 });
    fireEvent.pointerMove(rail, { pointerType: "mouse", button: 0, clientX: 50 });
    fireEvent.pointerUp(rail, { pointerType: "mouse", button: 0 });
    expect(rail.scrollLeft).toBeGreaterThan(0);
  });

  it("handles touch drag", () => {
    const { container } = render(<SelectedWorkRail projects={[project]} />);
    const rail = getRail(container);
    fireEvent.pointerDown(rail, { pointerType: "touch", button: 0, clientX: 100 });
    fireEvent.pointerMove(rail, { pointerType: "touch", button: 0, clientX: 50 });
    fireEvent.pointerUp(rail, { pointerType: "touch", button: 0 });
    expect(rail.scrollLeft).toBeGreaterThan(0);
  });

  it("opens the project drawer when inspecting a card", () => {
    render(<SelectedWorkRail projects={[project]} />);
    const buttons = screen.getAllByRole("button", { name: "Inspect LearningHub details" });
    expect(buttons.length).toBeGreaterThan(0);
    act(() => {
      fireEvent.click(buttons[0]!);
    });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("LearningHub");
  });

  it("exposes accessibility attributes on the rail", () => {
    const { container } = render(<SelectedWorkRail projects={[project]} />);
    const rail = getRail(container);
    expect(rail.getAttribute("aria-label")).toContain("Selected work projects rail");
    expect(rail.getAttribute("aria-roledescription")).toBe("horizontal carousel");
    expect(rail.getAttribute("tabindex")).toBe("0");
  });
});
