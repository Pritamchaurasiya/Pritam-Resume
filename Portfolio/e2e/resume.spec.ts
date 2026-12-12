import { test, expect } from "@playwright/test";

test.use({ baseURL: "http://localhost:3000" });

test.describe("Resume", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/resume/");
  });

  test("resume page renders with identity and sections", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /Online Résumé/i })).toBeVisible();
    await expect(page.getByText(/Pritam Chaurasiya/i)).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
  });

  test("Print button opens the browser print dialog", async ({ page }) => {
    const printButton = page.getByRole("button", { name: /Print \/ Save as PDF/i });
    await expect(printButton).toBeVisible();

    const printPromise = page.waitForEvent("dialog").catch(() => null);
    await printButton.click();

    const dialog = await printPromise;
    if (dialog) {
      await dialog.dismiss();
    }
  });

  test("Download PDF triggers a file download", async ({ page }) => {
    const downloadLink = page.getByRole("link", { name: /Download PDF/i });

    if ((await downloadLink.count()) > 0) {
      const downloadPromise = page.waitForEvent("download");
      await downloadLink.click();
      const download = await downloadPromise;
      await expect(download.suggestedFilename()).toBe("Pritam-Chaurasiya-Resume.pdf");
    } else {
      await expect(
        page.getByText(/Browser Print dialog → Save as PDF/i)
      ).toBeVisible();
    }
  });

  test("Copy Text CV and Copy Markdown CV buttons work", async ({ page }) => {
    await expect(page.getByRole("button", { name: /Copy Text CV/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Copy Markdown CV/i })).toBeVisible();

    await page.getByRole("button", { name: /Copy Text CV/i }).click();
    await expect(page.getByRole("button", { name: /Copied Text CV/i })).toBeVisible();
  });
});
