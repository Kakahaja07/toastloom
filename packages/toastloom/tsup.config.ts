import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "src/index.ts", headless: "src/headless.ts" },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  minify: true,
  // One shared chunk, so `toastloom` and `toastloom/headless` see the same global store.
  splitting: true,
  target: "es2020",
  external: ["react", "react-dom", "react/jsx-runtime"],
  // Toaster uses hooks, so Next.js App Router needs the client boundary.
  banner: { js: '"use client";' },
});
