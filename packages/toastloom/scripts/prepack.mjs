// The README, license and notices live at the repository root; npm needs copies in the package.
import { copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
for (const file of ["README.md", "LICENSE", "NOTICE.md"]) copyFileSync(join(pkg, "../..", file), join(pkg, file));
