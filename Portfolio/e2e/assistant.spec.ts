import { test, expect } from "@playwright/test";

test.describe("Assistant", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/api/v1/assistant/ask/", (route) => route.abort());
    await page.goto("/");
    await expect(page.locator(".study-fox")).toBeAttached();
    await page.waitForFunction(() =>
      document
        .querySelector("canvas")
        ?.getContext("2d")
        ?.getImageData(0, 0, 640, 640)
        .data.some((v) => v !== 0),
    );
  });

  test("pressing N opens the Portfolio Guide drawer", async ({ page }) => {
    await page.keyboard.press("KeyN");

    await expect(
      page.getByRole("dialog", { name: /Portfolio Guide/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Portfolio Guide" }),
    ).toBeVisible();
    await expect(page.getByText(/Hi! I'm Portfolio Guide./i)).toBeVisible();
    await expect(
      page.getByPlaceholder(/Ask about Pritam, LearningHub, or contact\.\.\./i),
    ).toBeVisible();
  });

  test("header Talk to Guide button opens the assistant", async ({ page }) => {
    await page
      .getByRole("button", { name: /Talk to Guide \(Press N\)/i })
      .click();
    await expect(
      page.getByRole("dialog", { name: /Portfolio Guide/i }),
    ).toBeVisible();
  });

  test("suggested question chips ask and receive a reply", async ({ page }) => {
    await page.keyboard.press("KeyN");

    await page.getByRole("button", { name: /Tell me about Pritam\./i }).click();

    await expect(
      page.getByRole("textbox", { name: "Ask Portfolio Guide" }),
    ).toHaveValue("");
    await expect(
      page
        .getByRole("log")
        .getByText(/forward deployment engineer/i)
        .first(),
    ).toBeVisible();
  });

  test("typing a question and pressing Enter sends it", async ({ page }) => {
    await page.keyboard.press("KeyN");

    const input = page.getByRole("textbox", { name: "Ask Portfolio Guide" });
    await input.fill("How can I contact him?");
    await input.press("Enter");

    await expect(
      page.getByRole("log").getByText(/reach Pritam directly at/i),
    ).toBeVisible();
  });

  test("language toggle switches to Hindi/Hinglish", async ({ page }) => {
    await page.keyboard.press("KeyN");

    const toggle = page.getByRole("button", { name: /Switch guide language/i });
    await expect(toggle).toHaveText("EN → HI");
    await toggle.click();

    await expect(toggle).toHaveText("HI → EN");
    await expect(
      page.getByPlaceholder(
        /Pritam ya LearningHub ke baare me puchhein\.\.\./i,
      ),
    ).toBeVisible();
  });

  test("spoken replies toggle and voice button are present", async ({
    page,
  }) => {
    await page.keyboard.press("KeyN");

    await expect(
      page.getByRole("button", {
        name: /Enable spoken replies|Disable spoken replies/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Start voice input/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Send message/i }),
    ).toBeVisible();
  });

  test("Escape closes the assistant drawer", async ({ page }) => {
    await page.keyboard.press("KeyN");
    await expect(
      page.getByRole("dialog", { name: /Portfolio Guide/i }),
    ).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("dialog", { name: /Portfolio Guide/i }),
    ).not.toBeVisible();
  });
});
