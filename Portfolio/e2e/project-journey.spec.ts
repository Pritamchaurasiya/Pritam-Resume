import { expect, test } from "@playwright/test";

test("language follows the client from the cover to the design, planner and quote", async ({
  page,
}) => {
  await page.goto("/");
  const hero = page.locator("#hero");
  await expect(hero.locator("canvas")).toHaveAttribute("data-painted", "true");
  await hero.getByRole("button", { name: /हिन्दी/ }).click();
  await expect(hero.getByRole("heading")).toContainText("आपकी वेबसाइट");
  await expect(hero.locator(".reply-link")).toHaveAttribute(
    "href",
    "/request/?via=whatsapp&lang=hi",
  );
  await expect(page.locator("#design")).toHaveAttribute("lang", "hi");
  await expect(page.locator("#plan")).toHaveAttribute("lang", "hi");
  await expect(page.locator("#work .plan-similar")).toHaveAttribute(
    "href",
    /lang=hi/,
  );
  await expect(page.locator("#design .reply-link")).toHaveAttribute(
    "href",
    /lang=hi/,
  );
  await expect(page.locator("#plan .reply-link")).toHaveAttribute(
    "href",
    /lang=hi/,
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  await hero.getByRole("link", { name: "कीमत पूछें" }).click();
  await expect(page.locator(".brief")).toHaveAttribute("lang", "hi");
  await expect(page.locator('input[name="name"]')).toHaveValue("");
});

test("the cover works without a canvas rendering context", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: () => null,
    });
  });
  await page.goto("/");
  const hero = page.locator("#hero");
  const drawing = hero.locator(".art-print");
  await expect(drawing).toBeVisible();
  const line = drawing.locator("path").first();
  const initial = await line.getAttribute("d");
  await hero.getByRole("button", { name: "Show Bloom" }).click();
  await expect(line).not.toHaveAttribute("d", initial!);
  await expect(hero.locator(".pause-art")).toBeHidden();
  await expect(hero.getByRole("link", { name: "Get a quote" })).toBeVisible();
});

test("skills support tab and arrow navigation with an associated panel", async ({
  page,
}) => {
  await page.goto("/about/");
  const skills = page.getByRole("tablist", { name: "Skill categories" });
  const first = skills.getByRole("tab").first();
  await first.focus();
  await page.keyboard.press("ArrowRight");
  const frontend = skills.getByRole("tab", { name: "Frontend" });
  await expect(frontend).toBeFocused();
  await expect(frontend).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel", { name: "Frontend" })).toBeVisible();
  await page.keyboard.press("Home");
  await expect(first).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(skills.getByRole("tab").last()).toBeFocused();
});
