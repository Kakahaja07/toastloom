// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

describe("server rendering", () => {
  it("imports and renders without touching browser globals", async () => {
    expect(typeof window).toBe("undefined");
    const { Toaster, toast } = await import("../src/index");
    toast("Created on the server");
    const html = renderToString(<Toaster />);
    expect(html).toContain('aria-label="Notifications alt+T"');
    // Toasts appear only after hydration, so server and client markup match.
    expect(html).not.toContain("Created on the server");
  });
});
