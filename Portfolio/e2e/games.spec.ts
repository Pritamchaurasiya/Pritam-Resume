import { test, expect } from "@playwright/test";

test.use({ baseURL: "http://localhost:3000" });

const games = [
  { id: "pi-rush", title: "Pi Rush", controls: "1–4 keys for choices" },
  { id: "reaction", title: "Reaction Timer", controls: "Click / Tap or Spacebar" },
  { id: "memory", title: "Memory Match", controls: "Click / Tap or Tab + Enter" },
  { id: "orbit", title: "Orbit Dodge", controls: "Space / ↑↓ / Click or Tap" },
];

test.describe("Games", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/games/");
  });

  test("games page loads with arcade heading and four game tabs", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /Mini-Game Arcade/i })).toBeVisible();
    await expect(page.getByText(/Four lightweight interactive experiments/i)).toBeVisible();

    const tabList = page.getByRole("tablist", { name: /Mini-games/i });
    await expect(tabList).toBeVisible();

    for (const game of games) {
      await expect(page.getByRole("tab", { name: game.title })).toBeVisible();
      await expect(page.getByText(game.controls)).toBeVisible();
    }
  });

  test("switching tabs loads each game and hides the loading skeleton", async ({
    page,
  }) => {
    for (const game of games) {
      await page.getByRole("tab", { name: game.title }).click();
      await expect(page.getByRole("tab", { name: game.title })).toHaveAttribute(
        "aria-selected",
        "true"
      );
      await expect(page.getByRole("heading", { name: game.title })).toBeVisible();
      await expect(page.getByText(game.controls)).toBeVisible();
      await expect(
        page.getByText(new RegExp(`Loading ${game.title}\\.\\.\\.`))
      ).not.toBeVisible();
    }
  });

  test("Pi Rush is interactive: starting a run begins the timer", async ({ page }) => {
    await page.getByRole("tab", { name: "Pi Rush" }).click();
    await expect(page.getByRole("heading", { name: "Pi Rush" })).toBeVisible();

    await page.getByRole("button", { name: /Play Free Arcade Run/i }).click();

    await expect(page.getByText(/60s|round/i)).toBeVisible();
  });

  test("Reaction Timer displays the signal prompt", async ({ page }) => {
    await page.getByRole("tab", { name: "Reaction Timer" }).click();
    await expect(page.getByText(/Reflex & Focus Calibration/i)).toBeVisible();
  });

  test("Memory Match supports keyboard play", async ({ page }) => {
    await page.getByRole("tab", { name: "Memory Match" }).click();
    await expect(page.getByText(/Pattern Recall Grid/i)).toBeVisible();
    await page.getByRole("tab", { name: "Memory Match" }).press("Enter");
    await expect(page.getByRole("tab", { name: "Memory Match" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  test("Orbit Dodge shows canvas controls hint", async ({ page }) => {
    await page.getByRole("tab", { name: "Orbit Dodge" }).click();
    await expect(page.getByText(/HTML5 Canvas Arcade/i)).toBeVisible();
  });
});
