import { test, expect } from "@playwright/test";

test.describe("Blog", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/blog/");
  });

  test("blog listing shows posts with title, description, date, and read link", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", { name: /Thoughts on building software/i }),
    ).toBeVisible();

    const posts = page.locator("article");
    await expect(posts).toHaveCount(2);

    const first = posts.first();
    await expect(
      first.getByRole("link", { name: /Read article/i }),
    ).toBeVisible();
    await expect(first.getByText(/min read/i)).toBeVisible();
    await expect(first.locator("time")).toBeVisible();
  });

  test("clicking a post opens the article page with MDX content", async ({
    page,
  }) => {
    const firstPost = page.locator("article").first();
    const title = await firstPost
      .getByRole("heading", { level: 2 })
      .textContent();

    await firstPost.getByRole("link", { name: /Read article/i }).click();

    await expect(page).toHaveURL(/\/blog\/[\w-]+\//);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      title ?? "",
    );
    await expect(page.getByText(/min read/i)).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Back to all articles/i }),
    ).toBeVisible();
  });

  test("article page back link returns to blog listing", async ({ page }) => {
    await page
      .locator("article")
      .first()
      .getByRole("link", { name: /Read article/i })
      .click();

    await page.getByRole("link", { name: /Back to all articles/i }).click();

    await expect(page).toHaveURL(/.*\/blog\//);
    await expect(
      page.getByRole("heading", { name: /Thoughts on building software/i }),
    ).toBeVisible();
  });

  test("RSS feed link is present on the listing", async ({ page }) => {
    await expect(
      page.locator("main").getByRole("link", { name: /RSS Feed/i }),
    ).toHaveAttribute("href", /feed\.xml/);
  });

  test("article search filters locally and clears", async ({ page }) => {
    const search = page.getByRole("searchbox", {
      name: "Search blog articles",
    });
    await search.fill("NoMatchingArticleExistsHere");
    await expect(page.locator("article")).toHaveCount(0);
    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(page.locator("article")).toHaveCount(2);
  });
});

test("code blocks in an article can be copied", async ({ page }) => {
  await page.addInitScript(() => {
    const copied: string[] = [];
    Object.defineProperty(window, "__copied", { value: copied });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => void copied.push(text) },
    });
  });
  await page.goto("/blog/my-dev-tools/");
  const block = page.locator("pre").first();
  await expect(block).toBeVisible();
  const code = ((await block.textContent()) ?? "").replace(/\n$/, "");
  await page.getByRole("button", { name: /Copy\s*code/i }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "Code copied" })).toHaveCount(1);
  expect(await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied)).toEqual([code]);
});

test("an article can be shared by copying its link", async ({ page }) => {
  await page.addInitScript(() => {
    const copied: string[] = [];
    Object.defineProperty(window, "__shared", { value: copied });
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => void copied.push(text) },
    });
  });
  await page.goto("/blog/my-dev-tools/");
  await page.getByRole("button", { name: /Share\s*this article/i }).click();
  await expect(page.getByRole("status").filter({ hasText: "Link copied" })).toHaveCount(1);
  const copied = await page.evaluate(() => (window as unknown as { __shared: string[] }).__shared);
  expect(copied).toHaveLength(1);
  expect(copied[0]).toMatch(/\/blog\/my-dev-tools\/$/);
});
