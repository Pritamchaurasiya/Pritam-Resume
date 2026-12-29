// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PortfolioProviders } from "@/components/providers/PortfolioProviders";
import { QrStudio } from "@/components/qr/QrStudio";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/qr/",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("QrStudio", () => {
  it("switches previewed QR asset and exposes PNG/SVG download links", () => {
    render(
      <PortfolioProviders>
        <QrStudio />
      </PortfolioProviders>,
    );

    expect(screen.getByRole("heading", { name: "Warm Paper Editorial", level: 2 })).toBeInTheDocument();

    const previewButtons = screen.getAllByRole("button", { name: "Preview" });
    expect(previewButtons.length).toBeGreaterThanOrEqual(6);

    fireEvent.click(previewButtons[0]!);
    expect(screen.getByRole("link", { name: /Download PNG/i })).toHaveAttribute("download");
    expect(screen.getByRole("link", { name: /Download SVG/i })).toHaveAttribute("download");
  });

  it("copies active URL and announces feedback in status live region", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(
      <PortfolioProviders>
        <QrStudio />
      </PortfolioProviders>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Copy link/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("https://pritam-resume.pages.dev/");
      expect(screen.getByRole("status")).toHaveTextContent(/Copied/);
    });
  });

  it("switches to Smart Contact vCard QR and shows Q error correction", () => {
    render(
      <PortfolioProviders>
        <QrStudio />
      </PortfolioProviders>,
    );

    const vcardHeading = screen.getByRole("heading", { name: "Smart Contact (vCard)", level: 3 });
    const card = vcardHeading.closest("article");
    expect(card).not.toBeNull();
    fireEvent.click(card!.querySelector("button")!);

    expect(screen.getByRole("heading", { name: "Smart Contact (vCard)", level: 2 })).toBeInTheDocument();
    expect(screen.getByText(/Level Q \(25%\)/)).toBeInTheDocument();
  });
});
