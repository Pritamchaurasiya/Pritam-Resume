import { test, expect } from "@playwright/test";

test.use({ baseURL: "http://localhost:3000" });

test.describe("Assistant", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("pressing N opens the Portfolio Guide drawer", async ({ page }) => {
    await page.keyboard.press("KeyN");

    await expect(page.getByRole("dialog", { name: /Portfolio Guide/i })).toBeVisible();
    await expect(page.getByText(/Portfolio Guide/i)).toBeVisible();
    await expect(page.getByText(/Hi! I'm Portfolio Guide./i)).toBeVisible();
    await expect(page.getByPlaceholder(/Ask about Pritam, LearningHub, or contact\.\.\./i)).toBeVisible();
  });

  test("floating Talk to Guide button opens the assistant", async ({ page }) => {
    await page.getByRole("button", { name: /Talk to Guide \(Press N\)/i }).click();
    await expect(page.getByRole("dialog", { name: /Portfolio Guide/i })).toBeVisible();
  });

  test("suggested question chips ask and receive a reply", async ({ page }) => {
    await page.keyboard.press("KeyN");

    await page.getByRole("button", { name: /Tell me about Pritam\./i }).click();

    await expect(page.getByRole("textbox", { name: /Ask about Pritam/i })).toHaveValue("");
    await expect(page.getByText(/Pritam/i)).toBeVisible();
  });

  test("typing a question and pressing Enter sends it", async ({ page }) => {
    await page.keyboard.press("KeyN");

    const input = page.getByRole("textbox", { name: /Ask about Pritam/i });
    await input.fill("How can I contact him?");
    await input.press("Enter");

    await expect(page.getByText(/You can reach Pritam directly at/i)).toBeVisible();
  });

  test("language toggle switches to Hindi/Hinglish", async ({ page }) => {
    await page.keyboard.press("KeyN");

    await expect(page.getByRole("button", { name: /EN → HI/i })).toBeVisible();
    await page.getByRole("button", { name: /EN → HI/i }).click();

    await expect(page.getByRole("button", { name: /HI → EN/i })).toBeVisible();
    await expect(page.getByPlaceholder(/Pritam ya LearningHub ke baare me puchhein\.\.\./i)).toBeVisible();
  });

  test("spoken replies toggle and voice button are present", async ({ page }) => {
    await page.keyboard.press("KeyN");

    await expect(page.getByRole("button", { name: /Enable spoken replies|Disable spoken replies/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Start voice input/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Send message/i })).toBeVisible();
  });

  test("Escape closes the assistant drawer", async ({ page }) => {
    await page.keyboard.press("KeyN");
    await expect(page.getByRole("dialog", { name: /Portfolio Guide/i })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /Portfolio Guide/i })).not.toBeVisible();
  });
});
