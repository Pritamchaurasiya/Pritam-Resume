import { afterEach, expect, it, vi } from "vitest";
import { notifyOwner } from "./notifyOwner";

const example = {
  name: "Test",
  email: "test@example.com",
  mobile: "9876543210",
  preferred_contact: "WhatsApp",
  site_type: "Booking",
  business: "",
  pages: "2",
  budget_inr: 36000,
  deadline: null,
  features: ["Forms"],
  requirements: "I would like to book a visit.",
  reference_url: "",
  assets: "Ready",
  consent: true,
  submission_key: "PRIVATE-DO-NOT-SEND",
  trap: "ignore",
};
afterEach(() => vi.restoreAllMocks());

it("requires a server ticket and consent", async () => {
  const post = vi.spyOn(globalThis, "fetch");
  await notifyOwner(undefined, "1234", example);
  await notifyOwner("ticket", "1234", { ...example, consent: false });
  expect(post).not.toHaveBeenCalled();
});
it("only sends approved fields to the owner and acknowledges with the ticket alone", async () => {
  const post = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ success: "true" }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  await notifyOwner("ticket", "1234", example);
  const [url, init] = post.mock.calls[0]!;
  expect(url).toEqual("https://formsubmit.co/ajax/pritamgamingxyz@gmail.com");
  const fields = init?.body as URLSearchParams;
  expect(fields.get("WhatsApp reply")).toEqual("https://wa.me/919876543210");
  expect(fields.toString()).not.toMatch(/PRIVATE|submission_key|trap|ticket/);
  expect(post.mock.calls[1]?.[1]?.body).toEqual(
    JSON.stringify({ ticket: "ticket" }),
  );
});
it("never confirms an unaccepted delivery or retries on its own", async () => {
  const post = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ success: "false" }));
  await notifyOwner("ticket", "1234", {
    name: "Test",
    email: "test@example.com",
    message: "A test message",
    project_type: "Website",
    timeline: "Flexible",
    scope_size: 2,
  });
  expect(post).toHaveBeenCalledTimes(1);
  expect(
    (post.mock.calls[0]?.[1]?.body as URLSearchParams).has("WhatsApp reply"),
  ).toBe(false);
});
