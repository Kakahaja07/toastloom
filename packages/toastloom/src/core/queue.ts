import type { Toast, ToastPosition } from "./types";

export interface StackItem {
  toast: Toast;
  /** 0 is the front of the stack. -1 while the toast is exiting. */
  index: number;
  /** Over the visible limit: hidden, and its timer does not run. */
  queued: boolean;
}

/**
 * Orders one stack newest first, with `priority: "high"` toasts ahead of the rest.
 * Toasts past `limit` wait in the queue and come forward as others leave.
 */
export function arrangeStack(toasts: readonly Toast[], limit: number): StackItem[] {
  const active: Toast[] = [];
  const exiting: Toast[] = [];
  for (let i = toasts.length - 1; i >= 0; i--) {
    const toast = toasts[i] as Toast;
    (toast.dismissed ? exiting : active).push(toast);
  }
  active.sort((a, b) => rank(b) - rank(a));

  return [
    ...active.map((toast, index) => ({ toast, index, queued: index >= limit })),
    ...exiting.map((toast) => ({ toast, index: -1, queued: false })),
  ];
}

const rank = (toast: Toast) => (toast.priority === "high" ? 1 : 0);

/** Loading and progress toasts stay until updated, unless given their own duration. */
export function resolveDuration(toast: Toast, fallback: number): number {
  if (toast.duration !== undefined) return toast.duration;
  if (toast.type === "loading" || toast.progress !== undefined) return Number.POSITIVE_INFINITY;
  return fallback;
}

/** Splits toasts into one list per position, in a stable position order. */
export function groupByPosition(toasts: readonly Toast[], fallback: ToastPosition): Array<[ToastPosition, Toast[]]> {
  const groups = new Map<ToastPosition, Toast[]>();
  for (const toast of toasts) {
    const position = toast.position ?? fallback;
    const group = groups.get(position);
    if (group) group.push(toast);
    else groups.set(position, [toast]);
  }
  return [...groups];
}
