import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { arrangeStack, groupByPosition, resolveDuration, type StackItem } from "../core/queue";
import { createScheduler, type Scheduler } from "../core/scheduler";
import type { ToastStore } from "../core/store";
import type { ToastPosition } from "../core/types";
import { useToastStore } from "./use-toast-store";

export interface UseToasterOptions {
  store?: ToastStore;
  /** Only toasts created with this `toasterId`. Leave unset for toasts without one. */
  toasterId?: string;
  /** Default 3. The rest wait in the queue. */
  visibleToasts?: number;
  /** Default 4000 ms. */
  duration?: number;
  /** Default `"bottom-right"`, for toasts without their own position. */
  position?: ToastPosition;
}

export interface ToastStack {
  position: ToastPosition;
  items: Array<StackItem & { duration: number }>;
}

/**
 * The engine under `<Toaster>`: picks this toaster's toasts, splits them into
 * stacks and queue, and runs their timers. Use it to build your own toaster.
 */
export function useToaster({
  store,
  toasterId,
  visibleToasts = 3,
  duration = 4000,
  position = "bottom-right",
}: UseToasterOptions = {}) {
  const { toasts, store: resolved, dismiss, remove, update } = useToastStore(store);
  const [pauseReasons, setPauseReasons] = useState<ReadonlySet<string>>(() => new Set());
  const [hidden, setHidden] = useState(false);
  const paused = hidden || pauseReasons.size > 0;

  const storeRef = useRef(resolved);
  storeRef.current = resolved;
  const schedulerRef = useRef<Scheduler | null>(null);
  schedulerRef.current ??= createScheduler((id) => storeRef.current.dismiss(id, "timeout"));
  const scheduler = schedulerRef.current;

  const stacks = useMemo<ToastStack[]>(() => {
    const mine = toasts.filter((t) => t.toasterId === toasterId);
    return groupByPosition(mine, position).map(([stackPosition, list]) => ({
      position: stackPosition,
      items: arrangeStack(list, visibleToasts).map((item) => ({
        ...item,
        duration: resolveDuration(item.toast, duration),
      })),
    }));
  }, [toasts, toasterId, position, visibleToasts, duration]);

  // Timers run only for toasts on screen; queued and exiting ones hold none.
  useEffect(() => {
    const running = new Set<string | number>();
    for (const stack of stacks) {
      for (const { toast, queued, duration: ms } of stack.items) {
        if (queued || toast.dismissed) continue;
        running.add(toast.id);
        scheduler.schedule(toast.id, ms, `${toast.version}:${ms}`, paused);
        scheduler.setPaused(toast.id, paused);
      }
    }
    scheduler.retain(running);
  }, [stacks, paused, scheduler]);

  useEffect(() => () => scheduler.dispose(), [scheduler]);

  // A hidden tab can't be read, so its toasts wait.
  useEffect(() => {
    const sync = () => setHidden(document.visibilityState === "hidden");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  /** Holds every timer until each `reason` passed here is resumed. */
  const pause = useCallback((reason: string) => {
    setPauseReasons((prev) => (prev.has(reason) ? prev : new Set(prev).add(reason)));
  }, []);

  const resume = useCallback((reason: string) => {
    setPauseReasons((prev) => {
      if (!prev.has(reason)) return prev;
      const next = new Set(prev);
      next.delete(reason);
      return next;
    });
  }, []);

  return { stacks, paused, pause, resume, dismiss, remove, update, store: resolved };
}
