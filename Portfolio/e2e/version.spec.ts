import { expect, test } from "@playwright/test";

test("the build says which commit it came from", async ({ request }) => {
  const response = await request.get("/version.json");
  expect(response.ok()).toBe(true);
  const info = (await response.json()) as { commit: string; builtAt: string };
  expect(info.commit.length).toBeGreaterThan(0);
  expect(Number.isNaN(Date.parse(info.builtAt))).toBe(false);
});
