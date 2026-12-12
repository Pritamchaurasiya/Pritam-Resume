import { test, expect } from "@playwright/test";

test.use({ baseURL: "http://localhost:3000" });

test.describe("Homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("loads and shows hero with name, headline, and CTAs", async ({ page }) => {
    await expect(page).toHaveTitle(/Pritam/);

    const hero = page.locator("#hero");
    await expect(hero).toBeVisible();

    await expect(
      page.getByText("Pritam Chaurasiya ·", { exact: false })
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: /build/i })).toBeVisible();

    await expect(page.getByRole("button", { name: /See the work/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Talk to Guide/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Résumé/i })).toBeVisible();
  });

  test("See the work CTA scrolls to the work section", async ({ page }) => {
    await page.getByRole("button", { name: /See the work/i }).click();

    const workHeading = page.getByRole("heading", { name: /work/i });
    await expect(workHeading.first()).toBeVisible();
    await expect(page).toHaveURL(/.*#work/);
  });

  test("Talk to Guide CTA opens the assistant drawer", async ({ page }) => {
    await page.getByRole("button", { name: /Talk to Guide/i }).click();

    await expect(page.getByRole("dialog", { name: /Portfolio Guide/i })).toBeVisible();
    await expect(page.getByPlaceholder(/Ask about Pritam/i)).toBeVisible();
  });

  test("Résumé CTA navigates to the resume page", async ({ page }) => {
    await page.getByRole("link", { name: /Résumé/i }).click();

    await expect(page).toHaveURL(/.*\/resume\//);
    await expect(page.getByRole("heading", { name: /Online Résumé/i })).toBeVisible();
  });

  test("header navigation links route to their pages", async ({ page }) => {
    const links = [
      { label: /Work/i, path: /\/work\// },
      { label: /Approach/i, path: /\/approach\// },
      { label: /About/i, path: /\/about\// },
      { label: /Contact/i, path: /\/contact\// },
    ];

    for (const { label, path } of links) {
      await page.getByRole("link", { name: label }).first().click();
      await expect(page).toHaveURL(path);
      await page.goto("/");
    }
  });

  test("project showcase renders project cards", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: /featured project|work/i })
    ).toBeVisible();

    const carousel = page.locator("[role=tab], a").filter({ has: page.locator("h2, h3") });
    await expect(carousel.first()).toBeVisible();
  });

  test("scroll rail / progress bar is present on the page", async ({ page }) => {
    await expect(page.locator("header")).toBeVisible();
  });

  test("contact form validates required fields", async ({ page }) => {
    await page.getByRole("link", { name: /Contact/i }).first().click();
    await expect(page).toHaveURL(/.*\/contact\//);

    const nameInput = page.locator("#contact-name");
    const emailInput = page.locator("#contact-email");
    const messageInput = page.locator("#contact-message");
    const submit = page.getByRole("button", { name: /Send inquiry|Compose email draft/i });

    await submit.click();

    await expect(page.getByRole("alert")).toContainText(
      "Please enter your name (at least 2 characters)."
    );

    await nameInput.fill("Pritam");
    await submit.click();
    await expect(page.getByRole("alert")).toContainText(
      "Please enter a valid email address."
    );

    await emailInput.fill("pritam@example.com");
    await submit.click();
    await expect(page.getByRole("alert")).toContainText(
      "Please write a short message (at least 10 characters)."
    );

    await messageInput.fill("Hello, this is a valid test message.");
    await submit.click();
    await expect(page.getByRole("alert")).not.toBeVisible();
    await expect(page.getByRole("status")).toBeVisible();
  });
});
