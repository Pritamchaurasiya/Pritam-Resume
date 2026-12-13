import { expect, test } from "@playwright/test";

test("service shortcut keeps the selected type editable in both languages", async ({
  page,
}) => {
  let payload: Record<string, unknown> = {};
  await page.route("**/api/v1/website-requests/", async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({ status: 201, json: { reference: "TEST-ONLY" } });
  });
  await page.goto("/");
  await page.locator(".site-options a[href$='type=store']").click();
  await expect(page.locator(".chosen-type")).toHaveText("Online store");
  await page.getByRole("button", { name: "हिन्दी" }).click();
  await expect(page.locator(".chosen-type")).toHaveText("ऑनलाइन स्टोर");
  await page.locator('input[name="name"]').fill("Test Client");
  await page.locator('input[name="email"]').fill("client@example.com");
  await page.locator('input[name="mobile"]').fill("+1 202 555 0123");
  const next = page.locator(".brief button[type=submit]");
  await next.click();
  await expect(
    page.getByRole("button", { name: "ऑनलाइन स्टोर" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "शिक्षा" }).click();
  await page.getByRole("button", { name: "संपर्क फ़ॉर्म" }).click();
  await page.locator("textarea").fill("कोचिंग के लिए एक कोर्स वेबसाइट चाहिए।");
  await next.click();
  await page.getByRole("button", { name: "English" }).click();
  await next.click();
  await expect(page.locator(".summary").nth(1)).toContainText("Education");
  await page.locator(".consent input").check();
  await next.click();
  await expect(page.locator(".received")).toContainText("TEST-ONLY");
  expect(payload).toMatchObject({
    site_type: "Education",
    features: ["Contact form"],
    consent: true,
  });
});
test("artwork supports arrow keys, horizontal drag and pause", async ({
  page,
}) => {
  await page.goto("/");
  // Wait for the interactive control, excluding hidden HTML during page startup.
  const cycle = page.getByRole("button", { name: "Change sculpture" });
  await expect(cycle).toHaveCount(1);
  await expect(cycle).toBeVisible();
  await cycle.focus();
  await cycle.press("ArrowLeft");
  await expect(page.locator(".knot canvas")).toHaveAccessibleName(
    "Bloom sculpture",
  );
  const canvas = page.locator(".knot canvas");
  await canvas.scrollIntoViewIfNeeded();
  const rect = await canvas.boundingBox();
  if (!rect) throw Error("Canvas missing");
  const x = rect.x + rect.width * 0.55,
    y = rect.y + rect.height * 0.5;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 100, y, { steps: 5 });
  await page.mouse.up();
  await expect(canvas).toHaveAccessibleName("Trefoil sculpture");
  await page.locator(".pause-art").click();
  await expect(page.locator(".contours")).toHaveCSS(
    "animation-play-state",
    "paused",
  );
});
test("mobile menu returns focus and restores scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const opener = page.getByRole("button", { name: "Open navigation menu" });
  await opener.click();
  await expect(
    page.getByRole("dialog", { name: "Mobile navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
  await opener.click();
  await page.locator(".menu-quote").click();
  await expect(page).toHaveURL(/\/request\/$/);
  await expect(page.locator(".brief input[name=name]")).toBeVisible();
});
