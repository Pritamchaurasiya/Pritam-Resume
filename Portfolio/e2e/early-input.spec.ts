import { expect, test } from "@playwright/test";

// Reproduce slow first visits without guessing how long hydration takes.
for (const [path, selector] of [
  ["/blog/", "#blog-search"],
  ["/contact/", "#contact-name"],
] as const) {
  test(`${path} keeps edits made as soon as the field becomes active`, async ({
    page,
  }) => {
    let release!: () => void;
    const delay = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/*.js*", async (route) => {
      await delay;
      await route.continue();
    });
    await page.route("**/healthz/", (route) => route.fulfill({ status: 200 }));
    const input = page.locator(selector);
    try {
      await page.goto(path, { waitUntil: "commit" });
      await expect(input).toBeVisible();
      await expect(input).toBeDisabled();
      if (path === "/contact/") {
        await expect(
          page.locator("form:has(#contact-name) [type=submit]"),
        ).toBeDisabled();
        await expect(
          page.locator("form:has(#contact-name) a[href^='mailto:']").first(),
        ).toBeVisible();
      }
    } finally {
      release();
    }
    await input.fill("Early visitor");
    if (path === "/blog/") {
      await expect(page.locator("article")).toHaveCount(0);
    } else {
      await page.locator("#contact-email").fill("example@example.org");
    }
    await expect(input).toHaveValue("Early visitor");
  });
}
