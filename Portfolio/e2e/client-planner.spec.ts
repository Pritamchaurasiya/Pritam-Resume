import { expect, test, type Page } from "@playwright/test";

async function fillContact(page: Page) {
  const form = page.locator(".brief form");
  await form.locator("input[name=name]").fill("Test Customer");
  await form.locator("input[name=email]").fill("client@example.com");
  await form.locator("input[name=mobile]").fill("+1 202 555 0137");
}

test("a website plan opens an editable WhatsApp reply request and retries safely", async ({
  page,
}) => {
  const sent: Record<string, unknown>[] = [];
  await page.route("**/api/v1/website-requests/", async (route) => {
    sent.push(route.request().postDataJSON());
    if (sent.length === 1) return route.abort("failed");
    return route.fulfill({ status: 201, json: { reference: "TEST-REPLY" } });
  });
  await page.goto("/");
  await page
    .locator("#hero")
    .getByRole("link", { name: "Plan your website" })
    .click();
  const plan = page.locator("#plan");
  await plan.getByRole("button", { name: "Book a visit" }).press("Enter");
  await expect(plan.getByRole("heading", { level: 3 })).toContainText(
    "booking",
  );
  await plan.getByRole("button", { name: "हिन्दी में देखें" }).click();
  await plan.getByRole("link", { name: /WhatsApp/ }).click();
  await expect(page.locator(".brief textarea")).toHaveValue(/बुकिंग/);
  await expect(page.locator("select[name=site_type]")).toHaveValue("Booking");
  await fillContact(page);
  const text = "Please set up a booking calendar for our design studio.";
  await page.locator("textarea").fill(text);
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator("textarea")).toHaveValue(text);
  const submit = page.locator(".brief button[type=submit]");
  await submit.click();
  expect(sent.length).toBe(0);
  await page.locator(".consent input").check();
  await submit.click();
  await expect(page.locator(".brief [role=alert]")).toBeVisible();
  await expect(page.locator(".received")).toHaveCount(0);
  await submit.click();
  await expect(page.locator(".received")).toContainText("TEST-REPLY");
  expect(sent).toHaveLength(2);
  expect(sent[0]).toEqual(sent[1]);
  expect(sent[0]).toMatchObject({
    preferred_contact: "WhatsApp",
    mobile: "+12025550137",
    site_type: "Booking",
    requirements: text,
    budget_inr: null,
    consent: true,
  });
  expect(page.url()).not.toMatch(/customer|example|555|calendar/i);
});

test("reply request can become a detailed brief without retyping or silent consent", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator("#hero")
    .getByRole("link", { name: /WhatsApp/ })
    .click();
  await fillContact(page);
  const form = page.locator(".brief form");
  await form.locator("select").selectOption("Online store");
  await form
    .locator("textarea")
    .fill("An online store for local handmade bags.");
  await form.locator("[name=budget_inr]").fill("35000");
  await form.locator(".consent input").check();
  await form.getByRole("button", { name: "Add more details" }).click();
  await expect(form.locator("select[name=preferred_contact]")).toHaveValue(
    "WhatsApp",
  );
  const next = form.locator("button[type=submit]");
  await next.click();
  await expect(form.locator("textarea")).toHaveValue(/handmade/);
  await next.click();
  await expect(form.locator("input[name=budget_inr]")).toHaveValue("35000");
  await next.click();
  await expect(form.locator(".consent input")).not.toBeChecked();
  await expect(form.locator(".summary").first()).toContainText("WhatsApp");
});

test("the reply form prepares the API only on input and sends no personal data before consent", async ({
  page,
}) => {
  const checks: {
    method: string;
    body: string | null;
    referrer: string | undefined;
    url: string;
  }[] = [];
  let submissions = 0;
  await page.route("**/healthz/**", async (route) => {
    const req = route.request();
    checks.push({
      method: req.method(),
      body: req.postData(),
      referrer: req.headers().referer,
      url: req.url(),
    });
    await route.abort("failed");
  });
  await page.route("**/api/v1/website-requests/", async (route) => {
    submissions++;
    await route.fulfill({ status: 201, json: { reference: "CHECK-ONLY" } });
  });
  await page.goto("/request/?via=whatsapp&plan=booking");
  await expect(page.locator("textarea")).toHaveValue(/booking/);
  expect(checks).toEqual([]);
  await fillContact(page);
  await expect.poll(() => checks.length).toBe(1);
  expect(checks[0]).toMatchObject({
    method: "HEAD",
    body: null,
    referrer: undefined,
  });
  expect(checks[0]?.url).toMatch(/\/healthz\/$/);
  expect(submissions).toBe(0);
  await page.locator(".consent input").check();
  await page.locator(".brief [type=submit]").click();
  await expect(page.locator(".received code")).toHaveText("CHECK-ONLY");
  expect(checks).toHaveLength(1);
  expect(submissions).toBe(1);
});

test("the WhatsApp form localizes its starter and preserves a client's edits", async ({
  page,
}) => {
  const orders: Record<string, unknown>[] = [];
  await page.route("**/healthz/", (route) => route.fulfill({ status: 200 }));
  await page.route("**/api/v1/website-requests/", (route) => {
    orders.push(route.request().postDataJSON());
    return route.fulfill({ status: 201, json: { reference: "REPLY-TEST" } });
  });
  await page.goto("/request/?via=whatsapp&type=booking");
  const form = page.locator(".brief form");
  await fillContact(page);
  await form.locator('[name="mobile"]').fill("+१ २०२ ५५५ ०१३७");
  await form.getByRole("button", { name: "Start with an example" }).click();
  const description = form.locator("textarea");
  await expect(description).toHaveValue(/booking page/);
  await page.locator(".brief-top button").click();
  await expect(description).toHaveValue(/बुकिंग/);
  const edited = "मेरी दुकान के लिए ग्राहकों को बुकिंग करने की सुविधा चाहिए।";
  await description.fill(edited);
  await form.locator(".consent input").check();
  await form.locator("[name=site_type]").selectOption("Business");
  await expect(form.locator(".consent input")).not.toBeChecked();
  await page.locator(".brief-top button").click();
  await expect(description).toHaveValue(edited);
  await form.locator("[name=deadline]").fill("2099-12-31");
  expect(orders).toHaveLength(0);
  await form.locator(".consent input").check();
  await form.locator("[type=submit]").click();
  await expect(page.locator(".received")).toContainText("REPLY-TEST");
  expect(orders).toHaveLength(1);
  expect(orders[0]).toMatchObject({
    mobile: "+12025550137",
    preferred_contact: "WhatsApp",
    deadline: "2099-12-31",
    requirements: edited,
  });
});
