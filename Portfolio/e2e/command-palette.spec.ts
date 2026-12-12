import { test, expect } from "@playwright/test";

test.use({ baseURL: "http://localhost:3000", reducedMotion: "reduce" });

test.describe("Command Palette", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("Ctrl+K opens the palette and focuses the search input", async ({ page }) => {
    await page.keyboard.press("Control+k");

    const dialog = page.getByRole("dialog", { name: /Command palette/i });
    await expect(dialog).toBeVisible();

    const search = page.getByRole("textbox", { name: /Search commands/i });
    await expect(search).toBeFocused();
  });

  test("typing filters commands and Enter navigates", async ({ page }) => {
    await page.keyboard.press("Control+k");

    const search = page.getByRole("textbox", { name: /Search commands/i });
    await search.type("work");

    await expect(page.getByRole("option", { name: /Open Work/i })).toBeVisible();
    await expect(page.getByRole("option", { name: /Open Blog/i })).not.toBeVisible();

    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/.*\/work\//);
    await expect(page.getByRole("dialog", { name: /Command palette/i })).not.toBeVisible();
  });

  test("typing blog then Enter navigates to /blog/", async ({ page }) => {
    await page.keyboard.press("Control+k");

    await page.getByRole("textbox", { name: /Search commands/i }).type("blog");
    await expect(page.getByRole("option", { name: /Open Blog/i })).toBeVisible();

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/.*\/blog\//);
  });

  test("Escape closes the palette without navigating", async ({ page }) => {
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog", { name: /Command palette/i })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /Command palette/i })).not.toBeVisible();
    await expect(page).toHaveURL("/");
  });

  test("the ⌘K header button opens and closes the palette", async ({ page }) => {
    await page.getByRole("button", { name: /Open command palette/i }).click();
    await expect(page.getByRole("dialog", { name: /Command palette/i })).toBeVisible();

    await page.getByRole("button", { name: /Close command palette/i }).click();
    await expect(page.getByRole("dialog", { name: /Command palette/i })).not.toBeVisible();
  });

  test("palette shows no matches when filtering returns nothing", async ({ page }) => {
    await page.keyboard.press("Control+k");

    await page.getByRole("textbox", { name: /Search commands/i }).type("zzznothing");
    await expect(page.getByText(/No matching commands found./i)).toBeVisible();
  });
});
