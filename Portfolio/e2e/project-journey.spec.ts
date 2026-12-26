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

test("the about page lists profile facts and the grouped stack", async ({
  page,
}) => {
  await page.goto("/about/");
  const facts = page.getByRole("complementary", { name: "Profile facts" });
  await expect(facts.getByText("Varanasi, UP, India")).toBeVisible();
  await expect(facts.getByText("Shubham Infotech")).toBeVisible();
  const stack = page.getByRole("region", {
    name: "Tools chosen for durability, not fashion.",
  });
  for (const group of ["Backend", "Frontend", "Tools & workflow", "Deployment"]) {
    await expect(
      stack.getByRole("heading", { name: group, exact: true }),
    ).toBeVisible();
  }
});
