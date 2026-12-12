// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProjectDrawer } from "@/components/projects/ProjectDrawer";
import { getFeaturedProject } from "@/data/portfolio";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) =>
    React.createElement("img", {
      src: props.src,
      alt: props.alt,
      width: props.width,
      height: props.height,
    }),
}));

afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
});

describe("ProjectDrawer", () => {
  it("switches across Overview, Architecture, and Status tabs and closes on Escape", () => {
    const onClose = vi.fn();
    const featured = getFeaturedProject();

    render(<ProjectDrawer project={featured} onClose={onClose} />);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Repository-Documented Stack")).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "Architecture" }));
    });
    expect(screen.getByText("Architecture Notes")).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "Status & Roadmap" }));
    });
    expect(screen.getByText("Implemented")).toBeInTheDocument();
    expect(screen.getByText("In Progress")).toBeInTheDocument();
    expect(screen.getByText("Planned")).toBeInTheDocument();

    act(() => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
