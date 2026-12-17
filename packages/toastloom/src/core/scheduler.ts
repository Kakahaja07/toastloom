import type { ToastId } from "./types";

interface Entry {
  key: string;
  remaining: number;
  /** `null` while paused. */
  deadline: number | null;
}

export interface Scheduler {
  /** Starts a timer, or restarts it when `key` changes. A non-finite duration clears it. */
  schedule(id: ToastId, duration: number, key: string, paused?: boolean): void;
  setPaused(id: ToastId, paused: boolean): void;
  cancel(id: ToastId): void;
  /** Cancels every timer whose id is not in `ids`. */
  retain(ids: ReadonlySet<ToastId>): void;
  dispose(): void;
}

/**
 * All toasts share one `setTimeout`, armed for whichever deadline comes first,
 * instead of one interval per toast.
 */
export function createScheduler(onExpire: (id: ToastId) => void, now: () => number = () => Date.now()): Scheduler {
  const entries = new Map<ToastId, Entry>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const arm = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    let next = Number.POSITIVE_INFINITY;
    for (const entry of entries.values()) {
      if (entry.deadline !== null && entry.deadline < next) next = entry.deadline;
    }
    if (next !== Number.POSITIVE_INFINITY) timer = setTimeout(fire, Math.max(0, next - now()));
  };

  const fire = () => {
    const t = now();
    const expired: ToastId[] = [];
    for (const [id, entry] of entries) {
      if (entry.deadline !== null && entry.deadline <= t) expired.push(id);
    }
    for (const id of expired) entries.delete(id);
    arm();
    for (const id of expired) onExpire(id);
  };

  return {
    schedule(id, duration, key, paused = false) {
      const current = entries.get(id);
      if (current?.key === key) return;
      if (!Number.isFinite(duration)) {
        if (current) {
          entries.delete(id);
          arm();
        }
        return;
      }
      entries.set(id, { key, remaining: duration, deadline: paused ? null : now() + duration });
      arm();
    },

    setPaused(id, paused) {
      const entry = entries.get(id);
      if (!entry || paused === (entry.deadline === null)) return;
      if (paused && entry.deadline !== null) {
        entry.remaining = Math.max(0, entry.deadline - now());
        entry.deadline = null;
      } else {
        entry.deadline = now() + entry.remaining;
      }
      arm();
    },

    cancel(id) {
      if (entries.delete(id)) arm();
    },

    retain(ids) {
      let changed = false;
      for (const id of entries.keys()) {
        if (!ids.has(id)) changed = entries.delete(id) || changed;
      }
      if (changed) arm();
    },

    dispose() {
      entries.clear();
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
    },
  };
}
