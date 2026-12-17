// Fails the build when package.json points at a file the build did not produce.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

const targets = new Set([pkg.main, pkg.module, pkg.types, pkg.style]);
const walk = (value) => {
  if (typeof value === "string") targets.add(value);
  else if (value && typeof value === "object") Object.values(value).forEach(walk);
};
walk(pkg.exports);

const missing = [...targets].filter((file) => file && !existsSync(join(root, file)));
if (missing.length) {
  console.error(`Missing export targets:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}

for (const file of ["dist/index.js", "dist/index.cjs", "dist/headless.js"]) {
  const code = readFileSync(join(root, file), "utf8");
  if (/react-dom\/|__SECRET_INTERNALS|react\.production/.test(code)) {
    console.error(`${file} appears to bundle React. It must stay a peer dependency.`);
    process.exit(1);
  }
}
console.log(`exports: ${targets.size} targets present, React not bundled`);
