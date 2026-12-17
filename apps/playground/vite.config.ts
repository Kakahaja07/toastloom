import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const src = (path: string) => fileURLToPath(new URL(`../../packages/toastloom/src/${path}`, import.meta.url));

// Runs against the library source, so edits to the package show up instantly.
// BASE_PATH is set by the GitHub Pages workflow, e.g. "/toastloom/".
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^toastloom\/styles\.css$/, replacement: src("styles/index.css") },
      { find: /^toastloom$/, replacement: src("index.ts") },
    ],
  },
  server: { port: 5199 },
});
