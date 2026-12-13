import { expect, test } from "@playwright/test";

test("sculpture pauses, swaps instantly while paused and resumes", async ({
  page,
}) => {
  await page.goto("/");
  const artwork = page.locator(".knot canvas");
  const pixels = () =>
    artwork.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const pause = page.getByRole("button", { name: "Pause sculpture" });
  const change = page.getByRole("button", { name: "Change sculpture" });
  await expect
    .poll(() =>
      artwork.evaluate((el: HTMLCanvasElement) =>
        el
          .getContext("2d")!
          .getImageData(0, 0, el.width, el.height)
          .data.some((v) => v > 0),
      ),
    )
    .toBe(true);
  await pause.click();
  await expect
    .poll(() =>
      page
        .locator(".orbit-track")
        .evaluate((el) => getComputedStyle(el, "::before").animationPlayState),
    )
    .toBe("paused");
  const initial = await pixels();
  await page.waitForTimeout(180);
  expect((await pixels()) === initial).toBe(true);
  await change.click();
  await expect(artwork).toHaveAccessibleName("Orbit sculpture");
  await expect.poll(async () => (await pixels()) !== initial).toBe(true);
  const orbit = await pixels();
  await page.getByRole("button", { name: "Play sculpture" }).click();
  await expect.poll(async () => (await pixels()) !== orbit).toBe(true);
});

test("reduced motion keeps project selection and stops decorative motion", async ({
  page,
}) => {
  await page.goto("/");
  const tabs = page.locator(".lab-tabs button");
  await tabs.nth(0).focus();
  await page.keyboard.press("End");
  await expect(tabs.nth(3)).toHaveAttribute("aria-selected", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(
    page.getByRole("button", { name: "Pause sculpture" }),
  ).toHaveCount(0);
  await expect(tabs.nth(3)).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".studio em path")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.getByRole("button", { name: "Change sculpture" }).click();
  await expect(page.locator(".knot canvas")).toHaveAccessibleName(
    "Orbit sculpture",
  );
  await page.getByRole("button", { name: "See the work" }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator("#lab-heading")).toBeInViewport();
});
