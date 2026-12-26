// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LiveLeaderboardPanel } from "@/components/games/LiveLeaderboardPanel";

const mockUseArcadeLeaderboard = vi.fn();

vi.mock("@/lib/useArcadeLeaderboard", () => ({
  useArcadeLeaderboard: (...args: unknown[]) => mockUseArcadeLeaderboard(...args),
}));

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.apiUrl;
  mockUseArcadeLeaderboard.mockReset();
});

describe("LiveLeaderboardPanel", () => {
  it("stays hidden when no backend API URL is configured", () => {
    mockUseArcadeLeaderboard.mockReturnValue({ entries: [], liveStatus: "idle" });
    const { container } = render(<LiveLeaderboardPanel gameId="reaction" title="Reaction Timer" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("formats game-specific score units and renders Live WS pill", () => {
    document.documentElement.dataset.apiUrl = "https://pritam-resume-api.onrender.com";
    mockUseArcadeLeaderboard.mockReturnValue({
      liveStatus: "live",
      entries: [
        { id: 1, player_alias: "Aarav", score: 185, mode: "arcade", accuracy: null },
      ],
    });
    const { rerender } = render(<LiveLeaderboardPanel gameId="reaction" title="Reaction Timer" />);
    expect(screen.getByText("185 ms")).toBeInTheDocument();
    expect(screen.getByText("Live WS")).toBeInTheDocument();

    mockUseArcadeLeaderboard.mockReturnValue({
      liveStatus: "rest",
      entries: [
        { id: 2, player_alias: "Neha", score: 12, mode: "arcade", accuracy: 100 },
      ],
    });
    rerender(<LiveLeaderboardPanel gameId="memory" title="Memory Match" />);
    expect(screen.getByText("12 moves")).toBeInTheDocument();
    expect(screen.getByText("Synced")).toBeInTheDocument();

    mockUseArcadeLeaderboard.mockReturnValue({
      liveStatus: "live",
      entries: [
        { id: 3, player_alias: "Karan", score: 420, mode: "arcade", accuracy: null },
      ],
    });
    rerender(<LiveLeaderboardPanel gameId="orbit" title="Orbit Dodge" />);
    expect(screen.getByText("420 pts")).toBeInTheDocument();
  });
});
