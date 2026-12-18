// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShareButton } from "./ShareButton";

const url = "https://example.test/blog/post/";
const nav = navigator as unknown as Record<string, unknown>;

function setNavigator(values: Record<string, unknown>) {
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(navigator, key, { value, configurable: true });
  }
}

afterEach(() => {
  cleanup();
  delete nav.share;
  delete nav.clipboard;
  vi.restoreAllMocks();
});

async function press() {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /share/i }));
  });
}

describe("ShareButton", () => {
  it("opens the device share sheet with the canonical link when there is one", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn();
    setNavigator({ share, clipboard: { writeText } });
    render(<ShareButton url={url} title="A post" text="About a post" />);
    await press();
    expect(share).toHaveBeenCalledWith({ title: "A post", text: "About a post", url });
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies the link where sharing is not available", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setNavigator({ share: undefined, clipboard: { writeText } });
    render(<ShareButton url={url} title="A post" />);
    await press();
    expect(writeText).toHaveBeenCalledWith(url);
    expect(screen.getAllByText("Link copied").length).toBeGreaterThan(0);
  });

  it("does nothing more when the visitor closes the share sheet", async () => {
    const share = vi
      .fn()
      .mockRejectedValue(new DOMException("closed", "AbortError"));
    const writeText = vi.fn();
    setNavigator({ share, clipboard: { writeText } });
    render(<ShareButton url={url} title="A post" />);
    await press();
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.queryByText(/Copy this link/)).not.toBeInTheDocument();
  });

  it("falls back to copying when sharing fails for another reason", async () => {
    const share = vi.fn().mockRejectedValue(new Error("not allowed"));
    const writeText = vi.fn().mockResolvedValue(undefined);
    setNavigator({ share, clipboard: { writeText } });
    render(<ShareButton url={url} title="A post" />);
    await press();
    expect(writeText).toHaveBeenCalledWith(url);
  });

  it("shows the link to copy by hand when the clipboard is refused", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    setNavigator({ share: undefined, clipboard: { writeText } });
    render(<ShareButton url={url} title="A post" />);
    await press();
    expect(screen.getByText(`Copy this link: ${url}`)).toBeInTheDocument();
  });
});
