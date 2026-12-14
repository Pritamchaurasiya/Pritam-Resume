import { portfolio } from "@/data/portfolio";
import { getApiBaseUrl } from "./api";

interface Contact {
  name: string;
  email: string;
  message: string;
  project_type: string;
  timeline: string;
  scope_size: number;
}
interface Order {
  name: string;
  email: string;
  mobile: string;
  preferred_contact: string;
  site_type: string;
  business: string;
  pages: string;
  budget_inr: number | null;
  deadline: string | null;
  features: string[];
  requirements: string;
  reference_url: string;
  assets: string;
  consent: boolean;
}

// New submissions get one signed ticket after the private record is saved.
// Never retry an ambiguous send or include the ticket in the external request.
export async function notifyOwner(
  ticket: unknown,
  id: string,
  entry: Contact | Order,
) {
  if (typeof ticket !== "string" || !ticket || !id) return;
  const order = "requirements" in entry;
  if (order && !entry.consent) return;
  const kind = order ? "Website request" : "Contact message";
  const fields: Record<string, string> = {
    _subject: "[Pritam] " + kind + " · " + id.slice(0, 8),
    _template: "table",
    _url: "https://pritam-resume.pages.dev/contact/",
    name: entry.name,
    email: entry.email,
    message: order ? entry.requirements : entry.message,
    Reference: id,
    "Private inbox":
      "https://pritam-resume-api.onrender.com/dashboard/?view=" +
      (order ? "orders" : "messages"),
  };
  if (order) {
    const phone = entry.mobile.startsWith("+")
      ? entry.mobile
      : "+91" + entry.mobile;
    Object.assign(fields, {
      "Reply by": entry.preferred_contact,
      Mobile: phone,
      Business: entry.business,
      Website: entry.site_type,
      Budget: entry.budget_inr
        ? "INR " + entry.budget_inr
        : "Estimate requested",
      Deadline: entry.deadline || "Flexible",
      Pages: entry.pages,
      Features: entry.features.join(", "),
      Assets: entry.assets,
      "Reference site": entry.reference_url,
    });
    if (
      entry.preferred_contact === "WhatsApp" &&
      /^\+[1-9][0-9]{7,14}$/.test(phone)
    ) {
      fields["WhatsApp reply"] = "https://wa.me/" + phone.slice(1);
    }
  } else {
    fields.Project = entry.project_type;
    fields.Timeline = entry.timeline;
    fields.Scope = String(entry.scope_size);
  }
  const api = getApiBaseUrl();
  try {
    // Old workers can control an open tab until it closes. Use only a worker
    // that understands this message and the production report endpoint.
    const worker =
      typeof navigator !== "undefined" && navigator.serviceWorker?.controller;
    if (
      worker &&
      worker.state === "activated" &&
      worker.scriptURL === new URL("/sw.js?mail=1", location.origin).href &&
      api === "https://pritam-resume-api.onrender.com"
    ) {
      worker.postMessage({ type: "owner-copy-v1", fields, ticket });
      return;
    }
  } catch {
    // A blocked or detached worker cannot accept a message. Use the page.
  }
  try {
    const result = await fetch(
      "https://formsubmit.co/ajax/" + portfolio.contact.email,
      {
        method: "POST",
        headers: { Accept: "application/json" },
        credentials: "omit",
        referrerPolicy: "origin",
        cache: "no-store",
        redirect: "error",
        body: new URLSearchParams(fields),
        keepalive: true,
      },
    );
    if (!result.ok || String((await result.json()).success) !== "true") return;
    await fetch(api + "/api/v1/mail/report/", {
      method: "POST",
      credentials: "omit",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket }),
    });
  } catch {
    // Do not send an ambiguous submission twice. The private inbox retains it.
  }
}
