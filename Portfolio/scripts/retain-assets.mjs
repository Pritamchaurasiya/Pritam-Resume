// The live export uses /v2 for its hashed assets. Keep a single generation
// from the previous successful deploy for visitors with an open tab.
import { cp, lstat, rename } from "node:fs/promises";
import { extname } from "node:path";

const cache = ".next/pages-assets";
const current = "out/v2/_next/static";
const backup = ".next/pages-previous";
const immutable = async (path) => {
  const file = await lstat(path);
  return (
    file.isDirectory() ||
    (file.isFile() && [".css", ".js", ".woff2"].includes(extname(path)))
  );
};

const previous = await lstat(cache).catch((error) => {
  if (error.code !== "ENOENT") throw error;
});
if (previous && !previous.isDirectory()) throw Error("Invalid asset directory");
if (previous) await rename(cache, backup);

// Snapshot before merging so old bundles expire at the following deploy.
await cp(current, cache, { recursive: true, filter: immutable });
if (previous?.isDirectory()) {
  await cp(backup, current, { recursive: true, force: false, filter: immutable });
}
