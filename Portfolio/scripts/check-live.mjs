// Run after publishing. A 200 response alone does not prove the browser can use the asset.
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const origin = "https://pritam-resume.pages.dev";
function get(path, flags = []) {
  return execFileSync("curl", ["-fsS", "--max-time", "40", ...flags, origin + path], {encoding:"utf8"});
}
const home = get("/");
const types = {css: "text/css", js: "(?:application|text)/javascript", woff2: "font/woff2"};
for (const [ext, type] of Object.entries(types)) {
  const path = home.match(new RegExp('(?:src|href)="(/v2/_next/static/[^"]+[.]' + ext + ')"'))?.[1];
  assert.ok(path, "Missing asset for " + ext);
  const actual = get(path, ["-o", process.platform === "win32" ? "NUL" : "/dev/null", "-w", "%{content_type}"]);
  assert.match(actual, new RegExp("^" + type + "(?:;|$)", "i"), path);
  console.log(path, actual);
}

// Which commit is live? Set EXPECT_COMMIT to fail when the site is behind.
const live = JSON.parse(get("/version.json", ["-H", "Cache-Control: no-cache"]));
console.log("live commit:", live.commit, "built:", live.builtAt);
if (process.env.EXPECT_COMMIT)
  assert.ok(
    live.commit.startsWith(process.env.EXPECT_COMMIT) ||
      process.env.EXPECT_COMMIT.startsWith(live.commit),
    "Live site is on " + live.commit + ", expected " + process.env.EXPECT_COMMIT,
  );
