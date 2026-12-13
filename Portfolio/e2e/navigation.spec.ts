import { test, expect } from "@playwright/test";

const pages = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work/" },
  { label: "Letter", href: "/letter/" },
  { label: "Now", href: "/now/" },
  { label: "Blog", href: "/blog/" },
  { label: "Notes", href: "/notes/" },
  { label: "About", href: "/about/" },
  { label: "Approach", href: "/approach/" },
];

const bonusPages = [
  { label: "Playground", href: "/playground/" },
  { label: "Uses", href: "/uses/" },
  { label: "Games", href: "/games/" },
  { label: "Résumé", href: "/resume/" },
  { label: "How this site was made", href: "/colophon/" },
  { label: "Contact", href: "/contact/" },
];

test.describe("Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("all 8 footer explore routes are reachable and render", async ({
    page,
  }) => {
    for (const { label, href } of pages) {
      await page
        .getByRole("navigation", { name: "Pages", exact: true })
        .getByRole("link", { name: label, exact: true })
        .click();
      await expect(page).toHaveURL(
        new RegExp(`${href.replace(/\//g, "\\/")}$`),
      );
      await expect(page.locator("main")).toBeVisible();
      await expect(page.locator("[role=dialog]")).not.toBeVisible();
      await page.goto("/");
    }
  });

  test("footer Work & Bonus routes are reachable", async ({ page }) => {
    for (const { label, href } of bonusPages) {
      await page
        .getByRole("navigation", { name: "Work & Bonus" })
        .getByRole("link", { name: label, exact: true })
        .click();
      await expect(page).toHaveURL(
        new RegExp(`${href.replace(/\//g, "\\/")}$`),
      );
      await expect(page.locator("main")).toBeVisible();
      await page.goto("/");
    }
  });

  test("header core nav links route to their pages", async ({ page }) => {
    const headerLinks = [
      { label: /Work/i, href: "/work/" },
      { label: /Approach/i, href: "/approach/" },
      { label: /About/i, href: "/about/" },
      { label: /Contact/i, href: "/contact/" },
    ];

    for (const { label, href } of headerLinks) {
      const menu = page.getByRole("button", { name: "Open navigation menu" });
      const mobile = await menu.isVisible();
      if (mobile) await menu.click();
      await page
        .getByRole("navigation", { name: mobile ? "Mobile" : "Primary" })
        .locator('a[href="' + href + '"]')
        .filter({ hasText: label })
        .click();
      await expect(page).toHaveURL(
        new RegExp(`${href.replace(/\//g, "\\/")}$`),
      );
      await page.goto("/");
    }
  });

  test("footer wordmark and Built with link navigate", async ({ page }) => {
    await page
      .locator("footer")
      .getByRole("link", { name: "pritam.", exact: true })
      .click();
    await expect(page).toHaveURL("/");

    await page.goto("/");
    await page.getByRole("link", { name: /Built with Next.js/i }).click();
    await expect(page).toHaveURL(/.*\/colophon\//);
  });

  test("footer Elsewhere external links have correct targets", async ({
    page,
  }) => {
    const elsewhere = page.getByRole("navigation", { name: "Elsewhere" });
    const github = elsewhere.getByRole("link", { name: /GitHub/i });
    await expect(github).toHaveAttribute("target", "_blank");

    const linkedin = elsewhere.getByRole("link", { name: /LinkedIn/i });
    await expect(linkedin).toHaveAttribute("target", "_blank");

    const rss = elsewhere.getByRole("link", { name: /RSS Feed/i });
    await expect(rss).toHaveAttribute("href", /feed\.xml/);
  });

  test("mobile drawer opens and navigates between routes", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    await page.getByRole("button", { name: /Open navigation menu/i }).click();
    await expect(
      page.getByRole("dialog", { name: /Mobile navigation/i }),
    ).toBeVisible();

    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Blog", exact: true })
      .click();
    await expect(page).toHaveURL(/.*\/blog\//);
    await expect(
      page.getByRole("dialog", { name: /Mobile navigation/i }),
    ).not.toBeVisible();
  });

  test("unknown route displays the recovery page", async ({ page }) => {
    const response = await page.goto("/does-not-exist/");
    expect(response?.status()).toEqual(404);
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  });
});
