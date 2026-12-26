// Only public, static resources go into this cache. Never intercept API calls or submissions.
const prefix = "pritam-public-";
const version = prefix + "__VERSION__";
const offline = ["/offline.html", "/pritam-resume.pdf"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(offline)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter(
        (key) => key.startsWith(prefix) && key !== version,
      );
      await Promise.all(old.map((key) => caches.delete(key)));
      if (self.registration?.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (offline.includes(url.pathname)) {
    event.respondWith(
      caches
        .open(version)
        .then(async (cache) => (await cache.match(url.pathname)) || fetch(req)),
    );
  } else if (req.mode === "navigate" && !url.pathname.startsWith("/api/")) {
    event.respondWith(
      (async () => {
        try {
          const preloaded = await event.preloadResponse;
          if (preloaded) return preloaded;
          return await fetch(req);
        } catch {
          const cache = await caches.open(version);
          const page = await cache.match("/offline.html");
          return page
            ? new Response(page.body, {
                headers: { "Content-Type": "text/html;charset=utf-8" },
              })
            : Response.error();
        }
      })(),
    );
  }
});

// The record has already been saved. Keep just one notification attempt alive
// across navigation. Nothing from the submission goes into storage or caches.
self.addEventListener("message", (event) => {
  if (
    event.origin !== self.location.origin ||
    event.source?.type !== "window" ||
    event.data?.type !== "owner-copy-v1"
  )
    return;
  const { fields, ticket } = event.data;
  if (!fields || typeof ticket !== "string" || !ticket || ticket.length > 512)
    return;
  const ref = fields.Reference;
  if (typeof ref !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(ref)) return;
  const order = fields["Reply by"] !== undefined;
  const api = "https://pritam-resume-api.onrender.com";
  const body = new URLSearchParams({
    _subject:
      "[Pritam] " +
      (order ? "Website request" : "Contact message") +
      " · " +
      ref.slice(0, 8),
    _template: "table",
    _url: "https://pritam-resume.pages.dev/contact/",
    "Private inbox":
      api + "/dashboard/?view=" + (order ? "orders" : "messages"),
  });
  // Keep the destination and control fields fixed, even for unexpected messages.
  for (const name of [
    "name",
    "email",
    "message",
    "Reference",
    "Reply by",
    "Mobile",
    "Business",
    "Website",
    "Budget",
    "Deadline",
    "Pages",
    "Features",
    "Assets",
    "Reference site",
    "Project",
    "Timeline",
    "Scope",
  ]) {
    if (typeof fields[name] === "string" && fields[name])
      body.set(name, fields[name]);
  }
  if (
    fields["Reply by"] === "WhatsApp" &&
    /^\+[1-9][0-9]{7,14}$/.test(fields.Mobile)
  ) {
    body.set("WhatsApp reply", "https://wa.me/" + fields.Mobile.slice(1));
  }
  event.waitUntil(
    sendOwnerCopy(body, api, ticket).catch(() => {
      // An unconfirmed attempt becomes visible for review in the private inbox.
    }),
  );
});

async function sendOwnerCopy(body, api, ticket) {
  const options = {
    method: "POST",
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
  };
  const result = await fetch(
    "https://formsubmit.co/ajax/pritamgamingxyz@gmail.com",
    {
      ...options,
      headers: { Accept: "application/json" },
      referrerPolicy: "origin",
      body,
    },
  );
  if (!result.ok || String((await result.json()).success) !== "true") return;
  await fetch(api + "/api/v1/mail/report/", {
    ...options,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticket }),
  });
}
