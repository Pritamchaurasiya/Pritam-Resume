import { expect, test } from "@playwright/test";

test("a busy home page doesn't fetch other routes before visitors interact", async ({
  page,
}) => {
  const routes: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.includes("__next.") && !path.startsWith("/__next."))
      routes.push(path);
  });
  await page.goto("/");
  const canvas = page.locator("#hero canvas");
  await expect
    .poll(() => canvas.evaluate((el: HTMLCanvasElement) => el.width))
    .toBeLessThan(960);
  await page.waitForLoadState("networkidle");
  expect(routes).toEqual([]);
  await page.getByRole("link", { name: "Get a quote", exact: true }).click();
  await expect(page.locator(".brief input[name=name]")).toBeVisible();
});

test("the process example and technical details are keyboard accessible", async ({
  page,
}) => {
  await page.goto("/#approach");
  const process = page.locator("#approach");
  const test = process.getByRole("button", { name: "Test", exact: true });
  await test.focus();
  await page.keyboard.press("Enter");
  await expect(test).toHaveAttribute("aria-pressed", "true");
  await expect(
    process.getByRole("heading", { name: /small screen/i }),
  ).toBeVisible();
  await process.getByRole("button", { name: "Launch" }).click();
  await expect(
    process.getByRole("heading", { name: /Go live/i }),
  ).toBeVisible();
  await expect(
    process.getByRole("link", { name: "See all 19 steps" }),
  ).toHaveAttribute("href", "/approach/");
  const tools = page.getByRole("region", { name: "Technical skills by area" });
  await tools
    .locator("summary")
    .filter({ hasText: "Backend & Data" })
    .press("Enter");
  await expect(tools.getByText("PostgreSQL", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("the canvas pauses away from the hero and resumes on return", async ({
  page,
}) => {
  await page.goto("/");
  const canvas = page.locator("#hero canvas");
  const snapshot = () =>
    canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL("image/webp", 0.3));
  await expect
    .poll(() => canvas.evaluate((el: HTMLCanvasElement) => el.width))
    .toBeLessThan(960);
  await page.locator("#design").scrollIntoViewIfNeeded();
  await expect(canvas).not.toBeInViewport();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  const still = await snapshot();
  await page.waitForTimeout(240);
  expect(still === (await snapshot())).toBe(true);
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(async () => still !== (await snapshot())).toBe(true);
});
