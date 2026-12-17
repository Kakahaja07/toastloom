// Next.js App Router needs "use client" as the very first statement of each entry.
// tsup puts its CJS interop helpers above the banner, so make sure it is on top.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "../dist");
const DIRECTIVE = '"use client";';

for (const file of ["index.js", "index.cjs", "headless.js", "headless.cjs"]) {
  const path = join(dist, file);
  const code = readFileSync(path, "utf8");
  if (!code.startsWith(DIRECTIVE)) writeFileSync(path, `${DIRECTIVE}\n${code}`);
}
