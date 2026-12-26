import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it, vi } from "vitest";
import { portfolio } from "@/data/portfolio";

const source = readFileSync("scripts/worker.js", "utf8");
const origin = "https://pritam-resume.pages.dev";
const ticket = "server-receipt-only";
function setup(accepted: boolean) {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ success: accepted }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  const listeners = new Map<string, (event: object) => void>();
  runInNewContext(source, {
    self: {
      location: { origin },
      addEventListener: listeners.set.bind(listeners),
    },
    fetch,
    URLSearchParams,
  });
  async function submit(sender: string) {
    const work: Promise<void>[] = [];
    listeners.get("message")!({
      origin: sender,
      source: { type: "window" },
      data: {
        type: "owner-copy-v1",
        ticket,
        fields: {
          Reference: "ORDER-12345",
          name: "Test",
          message: "Please get in touch",
          "Reply by": "WhatsApp",
          Mobile: "+12025550123",
          _cc: "never@example.com",
          submission_key: "secret",
          private_notes: "private",
        },
      },
      waitUntil(task: Promise<void>) {
        work.push(task);
      },
    });
    await Promise.all(work);
  }
  return { fetch, submit };
}

it("limits background copies to the site owner and reports only the ticket to the API", async () => {
  const { fetch, submit } = setup(true);
  await submit("https://example.org");
  expect(fetch).not.toHaveBeenCalled();
  await submit(origin);
  expect(fetch).toHaveBeenCalledTimes(2);
  const [target, options] = fetch.mock.calls[0]!;
  expect(target).toBe("https://formsubmit.co/ajax/" + portfolio.contact.email);
  expect(options.credentials).toBe("omit");
  expect(options.body.get("Private inbox")).toBe(
    "https://pritam-resume-api.onrender.com/dashboard/?ref=ORDER-12345",
  );
  expect(options.body.get("WhatsApp reply")).toBe("https://wa.me/12025550123");
  expect(options.body.toString()).not.toMatch(
    /_cc|secret|private_notes|server-receipt-only/,
  );
  const [api, report] = fetch.mock.calls[1]!;
  expect(api).toBe(
    "https://pritam-resume-api.onrender.com/api/v1/mail/report/",
  );
  expect(JSON.parse(report.body)).toEqual({ ticket });
});

it("never reports success for a rejected notification or sends it twice", async () => {
  const { fetch, submit } = setup(false);
  await submit(origin);
  expect(fetch).toHaveBeenCalledTimes(1);
});
