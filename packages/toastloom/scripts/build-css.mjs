// Inlines the @imports of src/styles/index.css into dist/styles.css. No CSS toolchain needed.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const styles = join(root, "src/styles");
const entry = readFileSync(join(styles, "index.css"), "utf8");
const files = [...entry.matchAll(/@import\s+"\.\/([^"]+)";/g)].map((m) => m[1]);

const css = files.map((file) => readFileSync(join(styles, file), "utf8").trim()).join("\n\n");

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/styles.css"), `${css}\n`);
console.log(`styles.css: ${files.length} files, ${(css.length / 1024).toFixed(1)} KB`);
