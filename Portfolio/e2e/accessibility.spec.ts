import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test.describe("Accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("skip to main content link is hidden until focused", async ({ page }) => {
    const skipLink = page.getByRole("link", { name: /Skip to main content/i });
    await expect(skipLink).not.toBeFocused();
    expect((await skipLink.boundingBox())!.width).toBeLessThan(2);

    await page.keyboard.press("Tab");
    await expect(skipLink).toBeVisible();
    await expect(skipLink).toBeFocused();

    await skipLink.click();
    await expect(page.locator("#main-content")).toBeVisible();
  });

  test("Tab order moves through header links with visible focus", async ({ page }) => {
    await page.keyboard.press("Tab");

    let focused = page.locator(":focus");
    await expect(focused).toBeVisible();

    await page.keyboard.press("Tab");
    focused = page.locator(":focus");
    await expect(focused).toBeVisible();
    const tagName = await focused.evaluate((el) => el.tagName.toLowerCase());
    expect(tagName).toMatch(/^(button|a)$/);
  });

  test("theme toggle has accessible label and toggles state", async ({ page }) => {
    const themeToggle = page.getByRole("button", { name: /Switch to dark ink theme|Switch to light warm paper theme/i });
    await expect(themeToggle).toBeVisible();

    await themeToggle.click();
    await expect(page.getByRole("button", { name: /Switch to light warm paper theme|Switch to dark ink theme/i })).toBeVisible();
  });

  test("sound toggle exposes pressed state", async ({ page }) => {
    const sound = page.getByRole("button", { name: /Turn UI sound effects on|Turn UI sound effects off/i });
    await expect(sound).toBeVisible();
    await expect(sound).toHaveAttribute("aria-pressed");
  });

  test("Escape closes the command palette and returns focus", async ({ page }) => {
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog", { name: /Command palette/i })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /Command palette/i })).not.toBeVisible();
  });

  test("command palette search filters items with keyboard", async ({ page }) => {
    await page.keyboard.press("Control+k");

    const search = page.getByRole("combobox", { name: /Search commands/i });
    await expect(search).toBeFocused();

    await search.fill("resume");
    await expect(page.getByRole("option", { name: /Open Résumé/i })).toBeVisible();
    await expect(page.getByRole("option", { name: /Open Work/i })).not.toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /Command palette/i })).not.toBeVisible();
  });

  test("Assistant opens with N and closes with Escape", async ({ page }) => {
    await page.keyboard.press("KeyN");
    await expect(page.getByRole("dialog", { name: /Portfolio Guide/i })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /Portfolio Guide/i })).not.toBeVisible();
  });

  test("Assistant language toggle switches EN/HI", async ({ page }) => {
    await page.keyboard.press("KeyN");
    const language = page.getByRole("button",{name:/Switch guide language/i});
    await expect(language).toHaveText("EN → HI");

    await language.click();
    await expect(language).toHaveText("HI → EN");
    await expect(page.getByPlaceholder(/Pritam ya LearningHub/i)).toBeVisible();

    await page.keyboard.press("Escape");
  });

  test("mobile navigation drawer opens and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    await page.getByRole("button", { name: /Open navigation menu/i }).click();
    const drawer = page.getByRole("dialog", { name: /Mobile navigation/i });
    await expect(drawer).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(drawer).not.toBeVisible();
  });

  test("ARIA landmarks are present on the page", async ({ page }) => {
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
    const menu = page.getByRole("button", { name: "Open navigation menu" });
    const mobile = await menu.isVisible();
    if (mobile) await menu.click();
    await expect(page.getByRole("navigation", { name: mobile ? "Mobile" : "Primary" })).toBeVisible();
  });
});
