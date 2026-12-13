import { test, expect } from "@playwright/test";

test.describe("Resume", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/resume/");
  });

  test("resume page renders with identity and sections", async ({ page }) => {
    await expect(
      page.getByText("Online Résumé", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: /Pritam Chaurasiya/i }),
    ).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
  });

  test("Print button opens the browser print dialog", async ({ page }) => {
    const printButton = page.getByRole("button", {
      name: /Print \/ Save as PDF/i,
    });
    await expect(printButton).toBeVisible();

    await page.evaluate(() => {
      window.print = () => {
        document.body.dataset.printRequested = "true";
      };
    });
    await printButton.click();
    await expect(page.locator("body")).toHaveAttribute(
      "data-print-requested",
      "true",
    );
  });

  test("Download PDF triggers a file download", async ({ page }) => {
    const downloadLink = page.getByRole("link", { name: /Download PDF/i });

    if ((await downloadLink.count()) > 0) {
      const downloadPromise = page.waitForEvent("download");
      await downloadLink.click();
      const download = await downloadPromise;
      await expect(download.suggestedFilename()).toBe(
        "Pritam-Chaurasiya-Resume.pdf",
      );
    } else {
      await expect(
        page.getByText(/Browser Print dialog → Save as PDF/i),
      ).toBeVisible();
    }
  });

  test("copy actions provide the selected CV format", async ({ page }) => {
    await page.evaluate(() =>
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            document.body.dataset.cv = text;
          },
        },
      }),
    );
    for (const format of ["Text", "Markdown"]) {
      await page
        .getByRole("button", { name: "Copy " + format + " CV" })
        .click();
      await expect(
        page.getByRole("button", { name: "Copied " + format + " CV" }),
      ).toBeVisible();
      await expect(page.locator("body")).toHaveAttribute(
        "data-cv",
        format === "Text"
          ? /^Pritam Chaurasiya — Forward Deployment Engineer/
          : /^# Pritam Chaurasiya/,
      );
    }
  });

  test("visitors can copy manually when clipboard access fails", async ({
    page,
  }) => {
    await page.evaluate(() =>
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: undefined,
      }),
    );
    await page.getByRole("button", { name: "Copy Markdown CV" }).click();
    await expect(
      page.getByRole("textbox", { name: "Résumé for manual copying" }),
    ).toHaveValue(/^# Pritam Chaurasiya/);
    await page.getByRole("button", { name: "Close text" }).click();
    await expect(
      page.getByRole("textbox", { name: "Résumé for manual copying" }),
    ).toHaveCount(0);
  });
});
