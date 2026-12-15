import { expect, test, type Page } from "@playwright/test";

async function openWebsiteStep(page: Page) {
  const name = page.getByRole("textbox", { name: /Full name|पूरा नाम/ });
  await expect(name).toHaveCount(1);
  await name.fill("Portfolio Demo");
  await page
    .getByRole("textbox", { name: /Email address|ईमेल आईडी/ })
    .fill("demo@example.org");
  await page
    .getByRole("textbox", { name: /Mobile number|मोबाइल नंबर/ })
    .fill("+1 202 555 0101");
  await page.locator(".brief button[type=submit]").click();
  await expect(page.locator(".brief-design")).toBeVisible();
}

test("the design studio responds to keyboard, pointer, viewport and motion preferences", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "preview three designs" }).click();
  await expect(page).toHaveURL(/#design$/);
  const studio = page.locator("#design");
  await expect(studio.locator("h2")).toBeFocused();
  const button = (name: string) =>
    studio.getByRole("button", { name, exact: true });
  await button("Pulse").click();
  const preview = studio.getByRole("img");
  await expect(preview).toHaveAccessibleName(/Pulse/);
  // The reduced-motion CSS leaves 0.01ms transitions, which WebKit still lists.
  expect(
    await preview.evaluate(
      (el) =>
        el
          .getAnimations({ subtree: true })
          .filter((a) => Number(a.effect?.getComputedTiming().duration) > 1)
          .length,
    ),
  ).toBe(0);
  await button("Phone preview").click();
  await expect(preview).toHaveAttribute("data-phone", "true");
  await button("Desktop preview").click();
  await button("Compare").click();
  const slider = studio.getByRole("slider");
  await slider.press("ArrowRight");
  await expect(slider).toHaveAttribute(
    "aria-valuetext",
    "Pulse 51%, Paper 49%",
  );
  await slider.press("End");
  await expect(slider).toHaveValue("100");
  await slider.click({ position: { x: 45, y: 45 } });
  expect(Number(await slider.inputValue())).toBeLessThan(30);
  await button("Noir").click();
  await expect(studio.getByRole("img")).toHaveCount(2);
  await expect(slider).toHaveAttribute("aria-valuetext", /Noir .*Pulse/);
  await button("Compare").click();
  await expect(slider).toHaveCount(0);
  await expect(preview).toHaveAccessibleName(/Noir/);
  await expect(
    studio.getByRole("link", { name: "Skip style selection" }),
  ).toHaveAttribute("href", "/request/");
});

test("a Hindi design selection stays editable and only the reviewed style is submitted", async ({
  page,
}) => {
  const orders: unknown[] = [];
  await page.route("**/api/v1/website-requests/", async (route) => {
    orders.push(route.request().postDataJSON());
    await route.fulfill({ status: 201, json: { reference: "DEMO-ONLY" } });
  });
  await page.goto("/#design");
  const studio = page.locator("#design");
  await studio.getByRole("button", { name: "हिन्दी" }).click();
  await studio.getByRole("button", { name: "Pulse" }).click();
  await studio.getByRole("link", { name: /Pulse डिज़ाइन/ }).click();
  await expect(page).toHaveURL(/request\/?\?lang=hi&style=pulse$/);
  await expect(page.locator(".chosen-design")).toContainText("बैंगनी");
  await openWebsiteStep(page);
  await expect(page.locator(".brief-design [aria-pressed=true]")).toHaveText(
    "Pulse",
  );
  await page.getByRole("button", { name: "शिक्षा", exact: true }).click();
  await page.getByRole("button", { name: "संपर्क फ़ॉर्म" }).click();
  const custom = "मुझे स्कूल के लिए वेबसाइट और एक संपर्क फ़ॉर्म चाहिए।";
  await page.locator("textarea").fill(custom);
  await page.getByRole("button", { name: "Noir" }).click();
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator("textarea")).toHaveValue(custom);
  const next = page.locator(".brief button[type=submit]");
  await next.click();
  await next.click();
  await expect(page.locator(".summary").nth(1)).toContainText("Noir");
  await page.locator(".consent input").check();
  await page.locator(".summary").nth(1).getByRole("button").click();
  await page.getByRole("button", { name: "Paper", exact: true }).click();
  await next.click();
  await next.click();
  await expect(page.locator(".consent input")).not.toBeChecked();
  await expect(page.locator(".summary").nth(1)).toContainText("Paper");
  expect(orders).toHaveLength(0);
  await page.locator(".consent input").check();
  await next.click();
  await expect(page.locator(".received")).toContainText("DEMO-ONLY");
  expect(orders).toHaveLength(1);
  expect(orders[0]).toMatchObject({
    site_type: "Education",
    features: ["Contact form", "Design: Paper (Warm ivory, classic serif)"],
    requirements: custom,
  });
});

test("an unrecognised style is ignored and a removed style stays off the request", async ({
  page,
}) => {
  let order: unknown;
  await page.route("**/api/v1/website-requests/", async (route) => {
    order = route.request().postDataJSON();
    await route.fulfill({ status: 201, json: { reference: "NO-STYLE" } });
  });
  await page.goto("/request/?type=store&style=unknown");
  await expect(page.locator(".chosen-type")).toHaveText("Online store");
  await expect(page.locator(".chosen-design")).toHaveCount(0);
  await openWebsiteStep(page);
  await page.getByRole("button", { name: "Pulse", exact: true }).click();
  await page.getByRole("button", { name: "Remove style" }).click();
  await expect(page.locator(".brief-design [aria-pressed=true]")).toHaveCount(
    0,
  );
  await page
    .locator("textarea")
    .fill("I would like a catalogue and a shopping cart.");
  const next = page.locator(".brief button[type=submit]");
  await next.click();
  await next.click();
  await page.locator(".consent input").check();
  await next.click();
  await expect(page.locator(".received")).toContainText("NO-STYLE");
  expect(order).toMatchObject({ features: [] });
});

test("a visitor can reach email without typing into a temporary form", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto("/");
    await expect(page.locator("#studio-headline")).toBeVisible();
    await expect(page.locator("#design")).toBeVisible();
    await page.goto("/request/");
    await expect(page.locator(".brief a[href^='mailto:']")).toBeVisible();
    await expect(page.locator(".brief input")).toHaveCount(0);
  } finally {
    await page.close();
  }
});
