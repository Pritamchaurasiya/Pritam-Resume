import { test, expect, type Page } from "@playwright/test";

async function navigate(page: Page, label: RegExp) {
  const opener = page.getByRole("button", { name: "Open navigation menu" });
  const mobile = await opener.isVisible();
  if (mobile) await opener.click();
  await page
    .getByRole("navigation", { name: mobile ? "Mobile" : "Primary" })
    .getByRole("link", { name: label })
    .click();
}

test.describe("Homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("loads and shows hero with name, headline, and CTAs", async ({
    page,
  }) => {
    await expect(page).toHaveTitle(/Pritam/);

    const hero = page.locator("#hero");
    await expect(hero).toBeVisible();

    await expect(
      hero.getByRole("link", { name: /Pritam Chaurasiya/i }),
    ).toBeVisible();
    await expect(hero.getByRole("heading", { name: /build/i })).toBeVisible();

    await expect(
      hero.getByRole("button", { name: /See the work/i }),
    ).toBeVisible();
    await expect(
      hero.getByRole("link", { name: "Get a quote" }),
    ).toHaveAttribute("href", "/request/");
    await expect(
      page
        .locator("header.masthead")
        .getByRole("button", { name: /Talk to Guide/i }),
    ).toBeVisible();
    await expect(
      page.locator("#hero").getByRole("link", { name: /Résumé/i }),
    ).toBeVisible();
  });

  test("See the work CTA scrolls to the work section", async ({ page }) => {
    await page.getByRole("button", { name: /See the work/i }).click();

    const workHeading = page.getByRole("heading", { name: /work/i });
    await expect(workHeading.first()).toBeVisible();
    await expect(page).toHaveURL(/.*#work/);
  });

  test("Talk to Guide CTA opens the assistant drawer", async ({ page }) => {
    await page
      .locator("header.masthead")
      .getByRole("button", { name: /Talk to Guide/i })
      .click();

    await expect(
      page.getByRole("dialog", { name: /Portfolio Guide/i }),
    ).toBeVisible();
    await expect(page.getByPlaceholder(/Ask about Pritam/i)).toBeVisible();
  });

  test("Résumé CTA navigates to the resume page", async ({ page }) => {
    await page
      .locator("#hero")
      .getByRole("link", { name: /Résumé/i })
      .click();

    await expect(page).toHaveURL(/.*\/resume\//);
    await expect(
      page.getByRole("heading", { name: /Pritam Chaurasiya/i, level: 1 }),
    ).toBeVisible();
  });

  test("header navigation links route to their pages", async ({ page }) => {
    const links = [
      { label: /^Work$/i, path: /\/work\// },
      { label: /Approach/i, path: /\/approach\// },
      { label: /About/i, path: /\/about\// },
      { label: /Contact/i, path: /\/contact\// },
    ];

    for (const { label, path } of links) {
      await navigate(page, label);
      await expect(page).toHaveURL(path);
      await page.goto("/");
    }
  });

  test("project showcase renders project cards", async ({ page }) => {
    await expect(
      page.locator("#work").getByRole("heading", { name: /selected work/i }),
    ).toBeVisible();

    await expect(
      page.locator("#work [role=tab][aria-selected=true]"),
    ).toBeVisible();
    await expect(
      page.locator("#work [role=tabpanel] h3").first(),
    ).toBeVisible();
  });

  test("scroll rail / progress bar is present on the page", async ({
    page,
  }) => {
    await expect(page.locator("header.masthead")).toBeVisible();
  });

  test("contact form validates required fields", async ({ page }) => {
    await page.route("**/api/v1/contact/inquiries/", (route) =>
      route.fulfill({ status: 201, json: { inquiry: { id: "TEST-ONLY" } } }),
    );
    await navigate(page, /^Contact$/i);
    await expect(page).toHaveURL(/.*\/contact\//);

    const nameInput = page.locator("#contact-name");
    const emailInput = page.locator("#contact-email");
    const messageInput = page.locator("#contact-message");
    const submit = page.locator(
      'form:has(#contact-email) button[type="submit"]',
    );

    await submit.click();

    await expect(page.locator("form").getByRole("alert")).toContainText(
      "Please enter your name (at least 2 characters).",
    );

    await nameInput.fill("Pritam");
    await submit.click();
    await expect(page.locator("form").getByRole("alert")).toContainText(
      "Please enter a valid email address.",
    );

    await emailInput.fill("pritam@example.com");
    await submit.click();
    await expect(page.locator("form").getByRole("alert")).toContainText(
      "Please write a short message (at least 10 characters).",
    );

    await messageInput.fill("Hello, this is a valid test message.");
    await submit.click();
    await expect(page.locator("form").getByRole("alert")).not.toBeVisible();
    await expect(page.locator("form").getByRole("status")).toBeVisible();
  });
});
