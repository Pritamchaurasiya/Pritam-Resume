import { cp, readFile, access } from "node:fs/promises";

const html = await readFile("out/index.html", "utf8");
if (!html.includes("/v2/_next/static/"))
  throw new Error("Missing production asset prefix");
await cp("out/_next/static", "out/v2/_next/static", { recursive: true });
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

// The design studio is a thumbnail on phones. Preserve transparency at each density.
await Promise.all([220, 380, 560].map((width) =>
  sharp("public/images/studio-headphones.webp")
    .resize(width)
    .webp({ quality: 83 })
    .toFile(`out/images/studio-headphones-${width}.webp`),
));

// Refresh the worker whenever its public offline snapshot changes.
const { createHash } = await import("node:crypto");
const { writeFile } = await import("node:fs/promises");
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
