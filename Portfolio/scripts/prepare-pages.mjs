import { cp, readFile, access } from "node:fs/promises";

const html = await readFile("out/index.html", "utf8");
if (!html.includes("/v2/_next/static/")) throw new Error("Missing production asset prefix");
await cp("out/_next/static", "out/v2/_next/static", { recursive: true });
for (const [, path] of html.matchAll(/(?:src|href)="(\/v2\/_next\/static\/[^"?]+)/g)) {
  await access("out" + path);
}
