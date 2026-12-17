import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createScheduler } from "../src/core/scheduler";

describe("scheduler", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("expires each toast at its own deadline", () => {
    const expired: Array<string | number> = [];
    const s = createScheduler((id) => expired.push(id));
    s.schedule("a", 1000, "0");
    s.schedule("b", 500, "0");
    vi.advanceTimersByTime(499);
    expect(expired).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(expired).toEqual(["b"]);
    vi.advanceTimersByTime(500);
    expect(expired).toEqual(["b", "a"]);
  });

  it("uses a single timer for many toasts", () => {
    const spy = vi.spyOn(globalThis, "setTimeout");
    const s = createScheduler(() => {});
    for (let i = 0; i < 20; i++) s.schedule(i, 1000 + i, "0");
    expect(vi.getTimerCount()).toBe(1);
    spy.mockRestore();
  });

  it("pauses and resumes with the time that was left", () => {
    const onExpire = vi.fn();
    const s = createScheduler(onExpire);
    s.schedule("a", 1000, "0");
    vi.advanceTimersByTime(600);
    s.setPaused("a", true);
    vi.advanceTimersByTime(5000);
    expect(onExpire).not.toHaveBeenCalled();
    s.setPaused("a", false);
    vi.advanceTimersByTime(399);
    expect(onExpire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onExpire).toHaveBeenCalledWith("a");
  });

  it("restarts only when the key changes", () => {
    const onExpire = vi.fn();
    const s = createScheduler(onExpire);
    s.schedule("a", 1000, "0");
    vi.advanceTimersByTime(800);
    s.schedule("a", 1000, "0");
    vi.advanceTimersByTime(200);
    expect(onExpire).toHaveBeenCalledTimes(1);

    s.schedule("b", 1000, "0");
    vi.advanceTimersByTime(800);
    s.schedule("b", 1000, "1");
    vi.advanceTimersByTime(800);
    expect(onExpire).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(200);
    expect(onExpire).toHaveBeenLastCalledWith("b");
  });

  it("never expires infinite durations and drops timers on cancel or retain", () => {
    const onExpire = vi.fn();
    const s = createScheduler(onExpire);
    s.schedule("forever", Number.POSITIVE_INFINITY, "0");
    s.schedule("a", 100, "0");
    s.schedule("b", 100, "0");
    s.cancel("a");
    s.retain(new Set());
    vi.advanceTimersByTime(10_000);
    expect(onExpire).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("starts paused when asked", () => {
    const onExpire = vi.fn();
    const s = createScheduler(onExpire);
    s.schedule("a", 100, "0", true);
    vi.advanceTimersByTime(1000);
    expect(onExpire).not.toHaveBeenCalled();
    s.setPaused("a", false);
    vi.advanceTimersByTime(100);
    expect(onExpire).toHaveBeenCalled();
  });
});
