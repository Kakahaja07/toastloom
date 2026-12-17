// Gzip budget for what an app pays when it imports the default entry and its CSS.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const BUDGET_KB = 10;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

// index.js plus the shared chunks it imports.
const seen = new Set();
const collect = (file) => {
  if (seen.has(file)) return;
  seen.add(file);
  const code = readFileSync(join(dist, file), "utf8");
  for (const [, dep] of code.matchAll(/from\s*"\.\/([^"]+\.js)"/g)) collect(dep);
};
collect("index.js");

const gz = (text) => gzipSync(text, { level: 9 }).length / 1024;
const js = gz([...seen].map((f) => readFileSync(join(dist, f), "utf8")).join("\n"));
const css = gz(readFileSync(join(dist, "styles.css"), "utf8"));

console.log(`JS  ${js.toFixed(2)} KB gzip (${[...seen].join(", ")})`);
console.log(`CSS ${css.toFixed(2)} KB gzip`);
console.log(`All ${(js + css).toFixed(2)} KB gzip, budget ${BUDGET_KB} KB for JS`);
if (js > BUDGET_KB) {
  console.error("Over the JS budget.");
  process.exit(1);
}
