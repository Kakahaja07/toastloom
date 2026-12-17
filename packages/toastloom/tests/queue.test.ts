import { describe, expect, it } from "vitest";
import { arrangeStack, groupByPosition, resolveDuration } from "../src/core/queue";
import type { Toast } from "../src/core/types";

let n = 0;
const make = (patch: Partial<Toast> = {}): Toast => ({
  id: `t${n++}`,
  type: "default",
  createdAt: n,
  version: 0,
  dismissed: false,
  ...patch,
});

describe("arrangeStack", () => {
  it("puts the newest first and queues past the limit", () => {
    const [a, b, c] = [make(), make(), make()];
    const stack = arrangeStack([a, b, c], 2);
    expect(stack.map((s) => [s.toast.id, s.index, s.queued])).toEqual([
      [c.id, 0, false],
      [b.id, 1, false],
      [a.id, 2, true],
    ]);
  });

  it("shows high priority toasts ahead of newer normal ones", () => {
    const urgent = make({ priority: "high" });
    const [x, y] = [make(), make()];
    const stack = arrangeStack([urgent, x, y], 1);
    expect(stack[0]?.toast.id).toBe(urgent.id);
    expect(stack.filter((s) => s.queued).map((s) => s.toast.id)).toEqual([y.id, x.id]);
  });

  it("keeps exiting toasts out of the count", () => {
    const leaving = make({ dismissed: true });
    const stays = make();
    const stack = arrangeStack([stays, leaving], 1);
    expect(stack).toEqual([
      { toast: stays, index: 0, queued: false },
      { toast: leaving, index: -1, queued: false },
    ]);
  });
});

describe("groupByPosition", () => {
  it("uses the fallback for toasts without a position", () => {
    const groups = groupByPosition([make(), make({ position: "top-center" })], "bottom-right");
    expect(groups.map(([p, list]) => [p, list.length])).toEqual([
      ["bottom-right", 1],
      ["top-center", 1],
    ]);
  });
});

describe("resolveDuration", () => {
  it("keeps loading and progress toasts open unless told otherwise", () => {
    expect(resolveDuration(make(), 4000)).toBe(4000);
    expect(resolveDuration(make({ type: "loading" }), 4000)).toBe(Number.POSITIVE_INFINITY);
    expect(resolveDuration(make({ progress: null }), 4000)).toBe(Number.POSITIVE_INFINITY);
    expect(resolveDuration(make({ progress: 40, duration: 900 }), 4000)).toBe(900);
  });
});
