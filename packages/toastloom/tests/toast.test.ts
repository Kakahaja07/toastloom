import { describe, expect, it, vi } from "vitest";
import { createToastStore } from "../src/core/store";
import { createToastApi } from "../src/core/toast";

const setup = () => {
  const store = createToastStore();
  store.subscribe(() => {});
  return { store, toast: createToastApi(store) };
};

describe("toast()", () => {
  it("creates each type", () => {
    const { store, toast } = setup();
    toast("Plain");
    toast.success("Saved");
    toast.error("Failed");
    toast.warning("Careful");
    toast.info("Heads up");
    toast.loading("Working");
    expect(store.getSnapshot().map((t) => [t.type, t.title])).toEqual([
      ["default", "Plain"],
      ["success", "Saved"],
      ["error", "Failed"],
      ["warning", "Careful"],
      ["info", "Heads up"],
      ["loading", "Working"],
    ]);
  });

  it("updates and dismisses", () => {
    const { store, toast } = setup();
    const id = toast.loading("Saving...");
    toast.update(id, { type: "success", title: "Saved successfully" });
    expect(store.get(id)).toMatchObject({ type: "success", title: "Saved successfully" });
    toast.dismiss(id);
    expect(store.get(id)?.dismissed).toBe(true);
    toast("other");
    toast.dismissAll();
    expect(store.getSnapshot().every((t) => t.dismissed)).toBe(true);
  });

  it("makes progress toasts indeterminate unless given a value", () => {
    const { store, toast } = setup();
    const a = toast.progress("Uploading");
    const b = toast.progress("Uploading video", { progress: 45, description: "45% completed" });
    expect(store.get(a)?.progress).toBeNull();
    expect(store.get(b)).toMatchObject({ progress: 45, description: "45% completed" });
  });

  it("stores custom renderers", () => {
    const { store, toast } = setup();
    const render = () => null;
    const id = toast.custom(render, { duration: 1000 });
    expect(store.get(id)).toMatchObject({ render, duration: 1000 });
  });

  it("controls history", () => {
    const { toast } = setup();
    toast.enableHistory(5);
    toast.dismiss(toast("Kept"));
    expect(toast.getHistory()).toHaveLength(1);
    toast.clearHistory();
    expect(toast.getHistory()).toHaveLength(0);
  });
});

describe("toast.promise()", () => {
  it("moves one toast from loading to success", async () => {
    const { store, toast } = setup();
    const { id, unwrap } = toast.promise(Promise.resolve({ name: "photo.png" }), {
      loading: "Uploading...",
      success: (file) => `${file.name} uploaded`,
      error: "Upload failed",
    });
    expect(store.get(id)).toMatchObject({ type: "loading", title: "Uploading..." });
    await expect(unwrap()).resolves.toEqual({ name: "photo.png" });
    await Promise.resolve();
    expect(store.getSnapshot()).toHaveLength(1);
    expect(store.get(id)).toMatchObject({ type: "success", title: "photo.png uploaded" });
  });

  it("shows the error state, with options from a function", async () => {
    const { store, toast } = setup();
    const finallyFn = vi.fn();
    const { id, unwrap } = toast.promise(() => Promise.reject(new Error("offline")), {
      loading: "Uploading...",
      error: (err) => ({ title: "Upload failed", description: (err as Error).message }),
      finally: finallyFn,
    });
    await expect(unwrap()).rejects.toThrow("offline");
    await new Promise((r) => setTimeout(r));
    expect(store.get(id)).toMatchObject({ type: "error", title: "Upload failed", description: "offline" });
    expect(finallyFn).toHaveBeenCalled();
  });

  it("catches a function that throws before returning a promise", async () => {
    const { store, toast } = setup();
    const { id } = toast.promise(
      () => {
        throw new Error("sync");
      },
      { loading: "…", error: "Broke" },
    );
    await new Promise((r) => setTimeout(r));
    expect(store.get(id)?.title).toBe("Broke");
  });

  it("closes the toast when a state has no message", async () => {
    const { store, toast } = setup();
    const { id } = toast.promise(Promise.resolve(1), { loading: "…" });
    await new Promise((r) => setTimeout(r));
    expect(store.get(id)?.dismissed).toBe(true);
  });

  it("does not bring back a toast the user closed while waiting", async () => {
    const { store, toast } = setup();
    let resolve!: (v: number) => void;
    const { id } = toast.promise(new Promise<number>((r) => (resolve = r)), {
      loading: "…",
      success: "Done",
    });
    toast.dismiss(id);
    store.remove(id);
    resolve(1);
    await new Promise((r) => setTimeout(r));
    expect(store.getSnapshot()).toHaveLength(0);
  });

  it("reuses an existing toast id instead of stacking duplicates", async () => {
    const { store, toast } = setup();
    toast.promise(Promise.resolve(1), { id: "save", loading: "Saving", success: "Saved" });
    toast.promise(Promise.resolve(2), { id: "save", loading: "Saving again", success: "Saved" });
    expect(store.getSnapshot()).toHaveLength(1);
  });
});
