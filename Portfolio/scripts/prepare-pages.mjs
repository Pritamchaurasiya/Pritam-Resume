import { cp, readFile, access } from "node:fs/promises";

const html = await readFile("out/index.html", "utf8");
if (!html.includes("/v2/_next/static/"))
  throw new Error("Missing production asset prefix");
await cp("out/_next/static", "out/v2/_next/static", { recursive: true });

// Says which commit this build came from, so a published site can be checked
// against the repository (https://<site>/version.json).
const commit =
  process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || "unknown";
const { writeFile } = await import("node:fs/promises");
await writeFile(
  "out/version.json",
  JSON.stringify({ commit, builtAt: new Date().toISOString() }) + "\n",
);
for (const [, path] of html.matchAll(
  /(?:src|href)="(\/v2\/_next\/static\/[^"?]+)/g,
)) {
  await access("out" + path);
}

// Export the existing portfolio mark for platforms that require raster icons.
const { default: sharp } = await import("sharp");
const mark = await readFile("src/app/icon.svg", "utf8");
for (const size of [180, 192, 512]) {
  await sharp(Buffer.from(mark), { density: 576 })
    .resize(size, size)
    .png()
    .toFile("out/app-" + size + ".png");
}
await sharp("out/app-512.png")
  .resize(384)
  .extend({ top: 64, bottom: 64, left: 64, right: 64, background: "#141311" })
  .flatten({ background: "#141311" })
  .png()
  .toFile("out/maskable.png");
await sharp("public/images/og-cover.svg").png().toFile("out/images/share.png");
await sharp("public/images/pritam-portrait.jpg")
  .resize(112, 112, { position: "top" })
  .webp()
  .toFile("out/images/avatar.webp");

// Avoid downloading full portraits and illustrations for small profile marks.
await Promise.all([
  sharp("public/images/pritam-portrait.jpg")
    .resize(224, 224, { position: "top" })
    .webp({ quality: 85 })
    .toFile("out/images/profile-224.webp"),
  sharp("public/images/guide-fox.webp")
    .resize(64, 64)
    .webp({ quality: 80 })
    .toFile("out/images/guide-64.webp"),
  sharp("public/images/guide-fox.webp")
    .resize(144, 144)
    .webp({ quality: 78 })
    .toFile("out/images/guide-144.webp"),
  sharp("public/images/guide-fox.webp")
    .resize(192, 192)
    .webp({ quality: 82 })
    .toFile("out/images/guide-192.webp"),
  sharp("public/images/guide-fox.webp")
    .resize(264, 264)
    .webp({ quality: 78 })
    .toFile("out/images/guide-264.webp"),
]);

// The design studio is a thumbnail on phones. Preserve transparency at each density.
await Promise.all(
  [220, 340, 460, 560].map((width) =>
    sharp("public/images/studio-headphones.webp")
      .resize(width)
      .webp({ quality: 80 })
      .toFile(`out/images/studio-headphones-${width}.webp`),
  ),
);

// Refresh the worker whenever its public offline snapshot changes.
const { createHash } = await import("node:crypto");
const worker = await readFile("scripts/worker.js", "utf8");
const revision = createHash("sha256")
  .update(worker)
  .update(await readFile("out/offline.html"))
  .update(await readFile("out/pritam-resume.pdf"))
  .digest("hex")
  .slice(0, 16);
await writeFile("out/sw.js", worker.replace("__VERSION__", revision));

// A sitemap entry must link to a real page that identifies itself to crawlers.
const sitemap = await readFile("out/sitemap.xml", "utf8");
const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
if (!urls.length || new Set(urls).size !== urls.length)
  throw Error("Invalid sitemap");
for (const url of urls) {
  const page = await readFile(
    "out" + new URL(url).pathname + "index.html",
    "utf8",
  );
  if (
    !page.includes('rel="canonical" href="' + url + '"') ||
    !page.includes('property="og:url" content="' + url + '"')
  )
    throw Error("Inconsistent metadata for " + url);
}
const manifest = JSON.parse(await readFile("out/app.webmanifest", "utf8"));
for (const icon of manifest.icons) await access("out" + icon.src);
console.log(
  "Verified canonical and share URLs for",
  urls.length,
  "pages and",
  manifest.icons.length,
  "app icons",
);

// A published route must not reference missing styles, scripts or image variants.
const assets = new Set();
for (const path of [
  ...urls.map((url) => new URL(url).pathname + "index.html"),
  "/404.html",
]) {
  const markup = await readFile("out" + path, "utf8");
  for (const [, file] of markup.matchAll(
    /(?:src|href)="(\/(?:v2\/_next\/static|images)\/[^"?#]+)/gi,
  ))
    assets.add(file);
  for (const [, srcSet] of markup.matchAll(/srcset="([^"]+)"/gi)) {
    for (const candidate of srcSet.split(",")) {
      const file = candidate.trim().split(/\s+/)[0];
      if (file.startsWith("/images/")) assets.add(file);
    }
  }
}
for (const file of assets) {
  await access("out" + file);
  if (file.startsWith("/images/")) await sharp("out" + file).metadata();
}
console.log("Verified", assets.size, "linked assets across the site");

// Verify static QR pack and crawler/discovery files are present in export output.
const requiredStatic = [
  "out/llms.txt",
  "out/humans.txt",
  "out/.well-known/security.txt",
  "out/_headers",
  "out/_redirects",
  "out/qr/pritam-qr-editorial.svg",
  "out/qr/pritam-qr-editorial.png",
  "out/qr/pritam-qr-obsidian.svg",
  "out/qr/pritam-qr-obsidian.png",
  "out/qr/pritam-qr-coral.svg",
  "out/qr/pritam-qr-coral.png",
  "out/qr/pritam-qr-resume.svg",
  "out/qr/pritam-qr-resume.png",
  "out/qr/pritam-qr-vcard.svg",
  "out/qr/pritam-qr-vcard.png",
  "out/qr/pritam-business-card.svg",
  "out/qr/pritam-business-card.png",
  "out/qr/pritam-qr-poster.svg",
  "out/qr/pritam-qr-poster.png",
];
for (const file of requiredStatic) await access(file);
console.log("Verified", requiredStatic.length, "QR & discovery static files");
