import { toast } from "toastloom";

/** Set by the GitHub Pages workflow from the repository it runs in. */
export const REPO_URL = import.meta.env.VITE_REPO_URL ?? "https://github.com/Kakahaja07/toastloom";
export const NPM_URL = "https://www.npmjs.com/package/toastloom";
export const INSTALL = "npm install toastloom";

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Closes every toast that belongs to one preview's toaster. */
export function clearToaster(toasterId: string) {
  for (const t of toast.store.getSnapshot()) {
    if (t.toasterId === toasterId) toast.dismiss(t.id);
  }
}
