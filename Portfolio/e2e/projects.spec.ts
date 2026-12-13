import { test, expect, type Page } from "@playwright/test";

async function openWork(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "See the work" }).click();
  const heading = page.locator("#lab-heading");
  await expect(heading).toBeInViewport();
  await expect(heading).toBeFocused();
}

test("project tabs preserve quiz progress, scoring and restart", async ({
  page,
}) => {
  await openWork(page);
  const quiz = page.locator(".quiz");
  const button = (name: string) =>
    quiz.getByRole("button", { name, exact: true });
  await button("Stack").click();
  await expect(quiz.getByRole("status")).toContainText("Answer: Queue");
  await button("Next question").click();
  await page.locator("#tab-pritam-portfolio").click();
  await page.locator("#tab-learninghub").click();
  await button("GET").click();
  await page.locator("#tab-learninghub-backend").click();
  await page.locator("#tab-learninghub").click();
  await expect(button("GET")).toBeDisabled();
  await button("Next question").click();
  await button("gap").click();
  await expect(quiz.getByRole("status")).toContainText("2 out of 3");
  await button("Start again").click();
  await expect(button("Queue")).toBeEnabled();
  await expect(button("Next question")).toBeDisabled();
});

test("a project opens an editable bilingual example and keeps custom text", async ({
  page,
}) => {
  await openWork(page);
  await page.getByRole("link", { name: "Plan a learning site" }).click();
  await expect(page.locator(".chosen-type")).toHaveText("Education");
  await page.locator("input[name=name]").fill("Sample Client");
  await page.locator("input[name=email]").fill("sample@example.org");
  await page.locator("input[name=mobile]").fill("+1 202 555 0101");
  await page.locator(".brief button[type=submit]").click();
  const requirements = page.locator(".brief textarea");
  await expect(requirements).toHaveValue("");
  await expect(page.locator(".brief-example p")).toContainText("quizzes");
  await page.getByRole("button", { name: "हिन्दी" }).click();
  await page.getByRole("button", { name: "उदाहरण लेकर बदलाव करें" }).click();
  await expect(requirements).toHaveValue(/विद्यार्थी/);
  await expect(requirements).toBeFocused();
  const custom = "I need a site for my music school.";
  await requirements.fill(custom);
  await page.getByRole("button", { name: "English" }).click();
  await page.getByRole("button", { name: "Booking", exact: true }).click();
  await expect(requirements).toHaveValue(custom);
  await expect(page.locator(".brief-example")).toHaveCount(0);
});

test("the guide opens a Hindi brief without adding private fields to the URL", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator(".masthead")
    .getByRole("button", { name: /Talk to Guide/ })
    .click();
  const panel = page.getByRole("dialog", { name: "Portfolio Guide" });
  await panel.getByRole("button", { name: /Switch guide language/ }).click();
  await panel.getByRole("link", { name: "वेबसाइट बनवाएँ" }).click();
  await expect(page).toHaveURL(/\/request\/\?lang=hi$/);
  await expect(page.locator(".brief")).toHaveAttribute("lang", "hi");
  await expect(page.locator(".brief h1")).toContainText("वेबसाइट बनवाएँ");
});

test("motion settings stop the fox feedback and preserve all answers", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openWork(page);
  await page.getByRole("button", { name: "Queue", exact: true }).click();
  await expect(page.locator(".study-fox")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".quiz [role=status]")).toContainText("Correct.");
  await expect(page.locator(".quiz .run")).toBeEnabled();
});

test("case studies change tabs by keyboard and return to the opening control", async ({
  page,
}) => {
  await openWork(page);
  const open = page.locator(".lab-links button");
  await open.focus();
  await open.press("Enter");
  const dialog = page.getByRole("dialog", { name: "LearningHub" });
  await expect(
    dialog.getByRole("button", { name: "Close project modal" }),
  ).toBeFocused();
  const tab = dialog.getByRole("tab", { name: "Overview" });
  await tab.press("ArrowRight");
  await expect(
    dialog.getByRole("tabpanel", { name: "Architecture" }),
  ).toContainText("Architecture Notes");
  await page.keyboard.press("End");
  await expect(
    dialog.getByRole("tabpanel", { name: "Status & Roadmap" }),
  ).toContainText("Planned");
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});

test("direct sculpture controls also work when motion is off", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const name of ["Bloom", "Orbit", "Trefoil"]) {
    const choice = page.getByRole("button", { name: "Show " + name });
    await choice.click();
    await expect(choice).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".knot canvas")).toHaveAccessibleName(
      name + " sculpture",
    );
    await expect(page.locator(".shape-picks [aria-pressed=true]")).toHaveCount(
      1,
    );
  }
});
