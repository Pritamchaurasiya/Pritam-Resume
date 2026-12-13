import { test, expect } from "@playwright/test";

const games = [
  { id: "pi-rush", title: "Pi Rush", controls: "1–4 keys for choices" },
  {
    id: "reaction",
    title: "Reaction Timer",
    controls: "Click / Tap or Spacebar",
  },
  {
    id: "memory",
    title: "Memory Match",
    controls: "Click / Tap or Tab + Enter",
  },
  { id: "orbit", title: "Orbit Dodge", controls: "Space / ↑↓ / Click or Tap" },
];

test.describe("Games", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/games/");
  });

  test("games page loads with arcade heading and four game tabs", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", { level: 1, name: /Mini-Game Arcade/i }),
    ).toBeVisible();
    await expect(
      page.getByText(/Four lightweight interactive experiments/i),
    ).toBeVisible();

    const tabList = page.getByRole("tablist", { name: /Mini-games/i });
    await expect(tabList).toBeVisible();

    for (const game of games) {
      await expect(page.getByRole("tab", { name: game.title })).toBeVisible();
    }
  });

  test("switching tabs loads each game and hides the loading skeleton", async ({
    page,
  }) => {
    for (const game of games) {
      await page.getByRole("tab", { name: game.title }).click();
      await expect(page.getByRole("tab", { name: game.title })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(
        page.getByRole("heading", { level: 3, name: game.title }),
      ).toBeVisible();
      await expect(page.getByText(game.controls)).toBeVisible();
      await expect(
        page.getByText(new RegExp(`Loading ${game.title}\\.\\.\\.`)),
      ).not.toBeVisible();
    }
  });

  test("Pi Rush is interactive: starting a run begins the timer", async ({
    page,
  }) => {
    await page.getByRole("tab", { name: "Pi Rush" }).click();
    await expect(
      page.getByRole("heading", { level: 3, name: "Pi Rush" }),
    ).toBeVisible();

    await page.getByRole("button", { name: /Play Free Arcade Run/i }).click();

    await expect(
      page.getByRole("button", { name: "Pause", exact: true }),
    ).toBeVisible();
  });

  test("Reaction Timer displays the signal prompt", async ({ page }) => {
    await page.getByRole("tab", { name: "Reaction Timer" }).click();
    await expect(page.getByText(/Tap or press Space to start/i)).toBeVisible();
  });

  test("Memory Match supports keyboard play", async ({ page }) => {
    await page.getByRole("tab", { name: "Memory Match" }).click();
    const cards = page.getByRole("button", { name: "Hidden card" });
    await expect(cards.first()).toBeVisible();
    const count = await cards.count();
    await cards.first().press("Enter");
    await expect(cards).toHaveCount(count - 1);
    await page.getByRole("tab", { name: "Memory Match" }).press("Enter");
    await expect(
      page.getByRole("tab", { name: "Memory Match" }),
    ).toHaveAttribute("aria-selected", "true");
  });

  test("Orbit Dodge shows canvas controls hint", async ({ page }) => {
    await page.getByRole("tab", { name: "Orbit Dodge" }).click();
    await expect(page.getByText(/flip orbit lane/i)).toBeVisible();
  });
});
