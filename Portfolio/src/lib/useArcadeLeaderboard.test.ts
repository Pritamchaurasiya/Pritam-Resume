// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toWebSocketUrl } from "@/lib/api";
import { useArcadeLeaderboard } from "@/lib/useArcadeLeaderboard";

class MockWebSocket {
  static instances: MockWebSocket[] = [];
  readonly url: string;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  closed = false;

  constructor(url: string) {
    this.url = url;
    MockWebSocket.instances.push(this);
  }

  close() {
    this.closed = true;
    this.onclose?.();
  }
}

afterEach(() => {
  MockWebSocket.instances = [];
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("toWebSocketUrl", () => {
  it("maps http/https API origins to ws/wss and blocks mock api.invalid", () => {
    expect(toWebSocketUrl("https://pritam-resume-api.onrender.com/", "/ws/arcade/pi-rush/")).toBe(
      "wss://pritam-resume-api.onrender.com/ws/arcade/pi-rush/",
    );
    expect(toWebSocketUrl("http://127.0.0.1:8000", "ws/arcade/pi-rush/")).toBe(
      "ws://127.0.0.1:8000/ws/arcade/pi-rush/",
    );
    expect(toWebSocketUrl("http://api.invalid", "/ws/arcade/pi-rush/")).toBeNull();
    expect(toWebSocketUrl("not-a-url", "/ws/arcade/pi-rush/")).toBeNull();
    expect(toWebSocketUrl("", "/ws/arcade/pi-rush/")).toBeNull();
  });
});

describe("useArcadeLeaderboard", () => {
  it("loads REST leaderboard and streams live WebSocket updates", async () => {
    vi.stubGlobal("WebSocket", MockWebSocket as unknown as typeof WebSocket);
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          results: [
            { id: 1, player_alias: "Alpha", score: 500, rank_label: "Pro", mode: "arcade", accuracy: 90 },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );

    const { result, unmount } = renderHook(() =>
      useArcadeLeaderboard("https://pritam-resume-api.onrender.com", "pi-rush", 5),
    );

    await waitFor(() => {
      expect(result.current.entries).toHaveLength(1);
    });
    expect(result.current.entries[0]?.player_alias).toBe("Alpha");

    expect(MockWebSocket.instances).toHaveLength(1);
    const socket = MockWebSocket.instances[0]!;
    expect(socket.url).toBe("wss://pritam-resume-api.onrender.com/ws/arcade/pi-rush/");

    act(() => {
      socket.onopen?.();
      socket.onmessage?.({
        data: JSON.stringify({
          type: "leaderboard_update",
          leaderboard: [
            { id: 2, player_alias: "Beta", score: 1200, rank_label: "Legend", mode: "daily", accuracy: 100 },
            { id: 1, player_alias: "Alpha", score: 500, rank_label: "Pro", mode: "arcade", accuracy: 90 },
          ],
        }),
      });
    });

    expect(result.current.liveStatus).toBe("live");
    expect(result.current.entries[0]?.player_alias).toBe("Beta");

    unmount();
    expect(socket.closed).toBe(true);
  });
});
