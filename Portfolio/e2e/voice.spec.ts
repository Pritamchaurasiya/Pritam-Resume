import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    class Mic {
      lang = "";
      onend = () => {};
      onresult = (event: unknown) => {
        void event;
      };
      start() {
        document.body.dataset.mic = this.lang;
        this.onresult({
          results: [[{ transcript: "प्रीतम से व्हाट्सऐप पर संपर्क कैसे करूँ" }]],
        });
        this.onend();
      }
      abort() {}
      stop() {
        this.onend();
      }
    }
    class Utterance {
      constructor(public text: string) {}
    }
    Object.defineProperties(window, {
      SpeechRecognition: { configurable: true, value: Mic },
      SpeechSynthesisUtterance: { value: Utterance },
      speechSynthesis: {
        value: {
          getVoices: () =>
            ["en-US", "en-IN", "hi-IN"].map((lang) => ({
              lang,
              name: "Test",
              localService: true,
              default: false,
            })),
          speak: (v: SpeechSynthesisUtterance) => {
            document.body.dataset.voice = v.lang;
            document.body.dataset.rate = String(v.rate);
            document.body.dataset.words = v.text;
          },
          cancel: () => {
            delete document.body.dataset.voice;
          },
        },
      },
    });
  });
});

test("Hindi dictation can be reviewed before sending and offers the WhatsApp form", async ({
  page,
}) => {
  await page.goto("/letter/");
  await page
    .getByRole("button", { name: /Talk to Guide/ })
    .first()
    .click();
  const dialog = page.getByRole("dialog", { name: "Portfolio Guide" });
  await dialog.getByRole("button", { name: /Switch guide language/ }).click();
  await dialog.getByRole("button", { name: "Start voice input" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-mic", "hi-IN");
  await expect(dialog.getByRole("textbox")).toHaveValue(/प्रीतम/);
  await expect(dialog.getByRole("log")).not.toContainText("कैसे करूँ");
  await dialog.getByRole("button", { name: "Enable spoken replies" }).click();
  await dialog.getByRole("button", { name: "Send message" }).click();
  await expect(dialog.locator('a[href*="whatsapp"]')).toHaveAttribute(
    "href",
    "/request/?via=whatsapp&lang=hi",
  );
  await expect(page.locator("body")).toHaveAttribute("data-voice", "hi-IN");
  await dialog.getByRole("button", { name: "Disable spoken replies" }).click();
  await expect(page.locator("body")).not.toHaveAttribute("data-voice", /./);
});

test("letter can switch script, narration speed and language, and stops for the guide", async ({
  page,
}) => {
  await page.goto("/letter/");
  const article = page.getByRole("article", { name: "Personal letter" });
  await article.getByText("Plain text").click();
  await expect(article.locator("[data-script]")).toHaveAttribute(
    "data-script",
    "false",
  );
  await article.getByRole("button", { name: /Reading speed/ }).click();
  await article.getByText("Listen", { exact: true }).click();
  await expect(page.locator("body")).toHaveAttribute("data-voice", "en-IN");
  await expect(page.locator("body")).toHaveAttribute("data-rate", /^1\.16/);
  await article.getByText("हिन्दी").click();
  await expect(page.locator("body")).not.toHaveAttribute("data-voice", /./);
  await article.getByText("चिट्ठी सुनें").click();
  await expect(page.locator("body")).toHaveAttribute("data-words", "नमस्ते,");
  await page
    .getByRole("button", { name: /Talk to Guide/ })
    .first()
    .click();
  await expect(page.locator("body")).not.toHaveAttribute("data-voice", /./);
});

test("microphone permission errors leave typing available", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechRecognition", {
      configurable: true,
      value: class {
        onerror = (event: unknown) => {
          void event;
        };
        start() {
          this.onerror({ error: "not-allowed" });
        }
      },
    });
  });
  await page.goto("/letter/");
  await page
    .getByRole("button", { name: /Talk to Guide/ })
    .first()
    .click();
  const dialog = page.getByRole("dialog", { name: "Portfolio Guide" });
  await dialog.getByRole("button", { name: "Start voice input" }).click();
  await expect(dialog.getByRole("status")).toContainText("Allow microphone");
  await dialog.getByRole("textbox").fill("Is this working?");
  await expect(dialog.getByRole("textbox")).toHaveValue("Is this working?");
});
