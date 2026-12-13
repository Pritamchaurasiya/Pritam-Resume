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
      fetch(req).catch(async () => {
        const cache = await caches.open(version);
        const page = await cache.match("/offline.html");
        return page
          ? new Response(page.body, {
              headers: { "Content-Type": "text/html;charset=utf-8" },
            })
          : Response.error();
      }),
    );
  }
});
