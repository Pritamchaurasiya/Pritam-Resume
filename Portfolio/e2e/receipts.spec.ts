import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const note = "A 3-page site for local bookings and payments.";
async function enterContact(page: Page) {
  await page.goto("/contact/");
  await page.locator("#contact-name").fill("Customer Example");
  await page.locator("#contact-email").fill("test@example.org");
  await page.locator("#contact-message").fill(note);
}

test("contact preserves edits on a false success, locks pending edits and retries with the same key", async ({
  page,
}) => {
  const bodies: Record<string, unknown>[] = [];
  let finish!: () => void;
  const delay = new Promise<void>((resolve) => {
    finish = resolve;
  });
  await page.route("**/api/v1/contact/inquiries/", async (route) => {
    bodies.push(route.request().postDataJSON());
    if (bodies.length === 1)
      return route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<h1>Loading</h1>",
      });
    await delay;
    await route.fulfill({
      status: 200,
      json: { duplicate: true, inquiry: { id: "MATCH-1234" } },
    });
  });
  await enterContact(page);
  const form = page.locator("form:has(#contact-name)");
  const send = form.locator("[type=submit]");
  await send.click();
  await expect(form.getByRole("alert")).toContainText("couldn’t confirm");
  await expect(page.locator("#contact-message")).toHaveValue(note);
  await send.click();
  await expect(page.locator("#contact-message")).toBeDisabled();
  await expect(send).toBeDisabled();
  await expect(
    page.getByText("Still waiting for a reference.", { exact: false }),
  ).toBeVisible({ timeout: 8500 });
  finish();
  await expect(page.locator("form code")).toHaveText("MATCH-1234");
  expect(bodies).toHaveLength(2);
  expect(bodies[0]?.mail_transport).toBe("browser");
  expect(bodies[1]).toEqual(bodies[0]);
  await expect(page.getByText("Add a detail by email")).toHaveAttribute(
    "href",
    /MATCH-1234$/,
  );
  const save = page.waitForEvent("download");
  await page.getByText("Save receipt").click();
  const file = await save;
  const data = await readFile(await file.path(), "utf8");
  expect(data).toContain("MATCH-1234");
  expect(data).not.toMatch(/test@example|local bookings|Customer Example/);
  await page.getByText("Write another message").click();
  await expect(page.locator("#contact-name")).toHaveValue("");
});

test("saved contact drafts reopen and offline submissions stay on the page", async ({
  page,
  context,
}) => {
  await page.route("**/api/v1/contact/inquiries/", (route) => route.abort());
  await enterContact(page);
  await page.getByRole("button", { name: "Save draft locally" }).click();
  await page.reload();
  await page.getByRole("button", { name: /Open · .+Customer Example/ }).click();
  await expect(page.locator("#contact-message")).toHaveValue(note);
  await context.setOffline(true);
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
  await page.locator("form:has(#contact-name) [type=submit]").click();
  await expect(page.locator("form [role=alert]")).toContainText("offline");
  await expect(page.locator("#contact-message")).toHaveValue(note);
  await context.setOffline(false);
  await page.getByRole("button", { name: "Clear drafts" }).click();
  await expect(
    page.getByText("Saved Browser Drafts", { exact: false }),
  ).toHaveCount(0);
});

test("a Hindi WhatsApp receipt wraps on a narrow phone and copies its reference", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const id = "2caae482-a175-41d3-bae9-000000000001";
  await page.route("**/api/v1/website-requests/", async (route) => {
    expect(route.request().postDataJSON()).toMatchObject({
      mail_transport: "browser",
      preferred_contact: "WhatsApp",
    });
    await route.fulfill({ status: 201, json: { reference: id } });
  });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) =>
          (document.body.dataset.copied = text),
      },
    }),
  );
  await page.goto("/request/?via=whatsapp&lang=hi");
  const form = page.locator(".brief form");
  await form.locator("[name=name]").fill("Customer Example");
  await form.locator("[name=email]").fill("test@example.org");
  await form.locator("[name=mobile]").fill("+12025550137");
  await form.locator("textarea").fill(note);
  await form.locator(".consent input").check();
  await form.locator("[type=submit]").click();
  await expect(page.locator(".received code")).toHaveText(id);
  await page.getByRole("button", { name: "नंबर कॉपी करें" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-copied", id);
  await expect(page.locator(".received")).toContainText("WhatsApp");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toEqual(0);
});
