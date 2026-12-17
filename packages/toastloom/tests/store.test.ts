import { describe, expect, it, vi } from "vitest";
import { createToastStore } from "../src/core/store";

const base = { type: "default" as const, title: "Hello" };

describe("store", () => {
  it("adds, updates and removes with unique ids", () => {
    const store = createToastStore();
    const a = store.add(base);
    const b = store.add(base);
    expect(a).not.toBe(b);
    expect(store.update(a, { title: "Changed" })).toBe(true);
    expect(store.get(a)).toMatchObject({ title: "Changed", version: 1 });
    store.remove(a);
    expect(store.getSnapshot().map((t) => t.id)).toEqual([b]);
    expect(store.update("missing", { title: "x" })).toBe(false);
  });

  it("returns a new snapshot only when something changed", () => {
    const store = createToastStore();
    const listener = vi.fn();
    store.subscribe(listener);
    const before = store.getSnapshot();
    store.add(base);
    expect(store.getSnapshot()).not.toBe(before);
    expect(listener).toHaveBeenCalledTimes(1);
    store.dismiss("missing");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("replaces a toast with the same id by default", () => {
    const store = createToastStore();
    store.add({ ...base, id: "net", type: "error", title: "Offline", description: "Old" });
    store.add({ ...base, id: "net", type: "error", title: "Still offline" });
    const toasts = store.getSnapshot();
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).toMatchObject({ id: "net", title: "Still offline", version: 1 });
    expect(toasts[0]?.description).toBeUndefined();
  });

  it("ignores or allows duplicates when asked", () => {
    const store = createToastStore();
    store.add({ ...base, id: "x", title: "First" });
    expect(store.add({ ...base, id: "x", title: "Second", dedupe: "ignore" })).toBe("x");
    expect(store.get("x")?.title).toBe("First");
    const other = store.add({ ...base, id: "x", dedupe: "allow" });
    expect(other).not.toBe("x");
    expect(store.getSnapshot()).toHaveLength(2);
  });

  it("brings back a toast that was exiting when its id is reused", () => {
    const store = createToastStore();
    store.subscribe(() => {});
    store.add({ ...base, id: "x" });
    store.dismiss("x");
    expect(store.get("x")?.dismissed).toBe(true);
    store.add({ ...base, id: "x", dedupe: "ignore" });
    expect(store.get("x")?.dismissed).toBe(false);
  });

  it("marks toasts as exiting while a toaster is mounted, and calls callbacks", () => {
    const store = createToastStore();
    store.subscribe(() => {});
    const onDismiss = vi.fn();
    const onAutoClose = vi.fn();
    const id = store.add({ ...base, onDismiss, onAutoClose });
    store.dismiss(id, "timeout");
    expect(store.get(id)?.dismissed).toBe(true);
    expect(onDismiss).toHaveBeenCalledWith(expect.objectContaining({ id }), "timeout");
    expect(onAutoClose).toHaveBeenCalledTimes(1);
    store.dismiss(id, "timeout");
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("calls onAutoClose only for the timer", () => {
    const store = createToastStore();
    const onAutoClose = vi.fn();
    store.dismiss(store.add({ ...base, onAutoClose }), "user");
    expect(onAutoClose).not.toHaveBeenCalled();
  });

  it("releases dismissed toasts at once when nothing is subscribed", () => {
    const store = createToastStore();
    store.add(base);
    store.add(base);
    store.dismiss();
    expect(store.getSnapshot()).toHaveLength(0);
  });

  it("keeps history only when turned on, newest first, within the limit", () => {
    const store = createToastStore();
    store.dismiss(store.add({ ...base, title: "a" }));
    expect(store.getHistory()).toHaveLength(0);

    store.setHistoryLimit(2);
    for (const title of ["b", "c", "d"]) store.dismiss(store.add({ ...base, title }), "user");
    expect(store.getHistory().map((h) => h.toast.title)).toEqual(["d", "c"]);
    expect(store.getHistory()[0]?.reason).toBe("user");
    store.clearHistory();
    expect(store.getHistory()).toHaveLength(0);
  });
});
