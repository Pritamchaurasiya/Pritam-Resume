import { test, expect, type Page } from "@playwright/test";

const ROUTES = [
  "/", "/work/", "/resume/", "/about/", "/contact/", "/request/", "/blog/", "/approach/",
  "/letter/", "/now/", "/notes/", "/playground/", "/uses/", "/colophon/", "/games/",
];
const WIDTHS = [320, 390, 768];

// The body clips horizontal overflow, so look for content that is cut off instead
// of relying on a scrollbar. Anything inside its own clipping box is intentional.
function cutOffElements(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const contained = (el: Element) => {
      for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
        if (getComputedStyle(node).overflowX !== "visible") return true;
      }
      return false;
    };
    return Array.from(document.body.querySelectorAll("*"))
      .filter((el) => {
        const box = el.getBoundingClientRect();
        return (
          box.width > 0 &&
          box.right > width + 1 &&
          getComputedStyle(el).visibility !== "hidden" &&
          !contained(el)
        );
      })
      .slice(0, 5)
      .map(
        (el) =>
          `${el.tagName.toLowerCase()} "${el.getAttribute("class")?.slice(0, 80) ?? ""}" ends at ${Math.round(el.getBoundingClientRect().right)}px of ${width}px`,
      );
  });
}

test.describe("Responsive layout", () => {
  for (const route of ROUTES) {
    test(`${route} fits phone and tablet widths`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "Desktop Chrome", "Sets its own widths");
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(route);
        await page.evaluate(() => document.fonts.ready);
        expect.soft(await cutOffElements(page), `${route} at ${width}px`).toEqual([]);
      }
    });
  }

  test("timeline markers do not cover their cards on a phone", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "Desktop Chrome", "Sets its own widths");
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/");
    const section = page.locator("section", { hasText: "Learning path & milestones" });
    const overlaps = await section.locator(".editorial-card").evaluateAll((cards) =>
      cards.filter((card) => {
        const marker = card.parentElement?.parentElement?.querySelector(":scope > .absolute");
        return !marker || card.getBoundingClientRect().left < marker.getBoundingClientRect().right;
      }).length,
    );
    expect(overlaps).toBe(0);
  });

  test("résumé section tabs stay on one row on a phone", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "Desktop Chrome", "Sets its own widths");
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/resume/");
    const tabs = page.getByRole("navigation", { name: "Jump to résumé section" });
    expect((await tabs.boundingBox())?.height).toBeLessThanOrEqual(56);
  });
});
