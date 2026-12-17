import type { DedupePolicy, DismissReason, Toast, ToastHistoryEntry, ToastId, ToastUpdate } from "./types";

export type ToastInput = Omit<Toast, "id" | "createdAt" | "version" | "dismissed"> & {
  id?: ToastId;
  dedupe?: DedupePolicy;
};

export interface ToastStore {
  subscribe(listener: () => void): () => void;
  getSnapshot(): readonly Toast[];
  getHistory(): readonly ToastHistoryEntry[];
  get(id: ToastId): Toast | undefined;
  add(input: ToastInput): ToastId;
  update(id: ToastId, patch: ToastUpdate): boolean;
  /** Starts the exit. Without an id, dismisses every toast. */
  dismiss(id?: ToastId, reason?: DismissReason): void;
  /** Drops the toast from state. The Toaster calls this once the exit animation ends. */
  remove(id: ToastId): void;
  /** History is off (0) by default so dismissed toasts are released. */
  setHistoryLimit(limit: number): void;
  clearHistory(): void;
}

let storeCount = 0;

export function createToastStore(): ToastStore {
  const prefix = `tk${storeCount++ || ""}-`;
  let counter = 0;
  let toasts: readonly Toast[] = [];
  let history: readonly ToastHistoryEntry[] = [];
  let historyLimit = 0;
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of listeners) listener();
  };

  const store: ToastStore = {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => toasts,
    getHistory: () => history,
    get: (id) => toasts.find((t) => t.id === id),

    add({ id: requested, dedupe = "replace", ...data }) {
      const existing = requested === undefined ? undefined : store.get(requested);

      if (existing && dedupe === "ignore" && !existing.dismissed) return existing.id;

      // "ignore" on a toast that is already leaving brings it back, like "replace".
      if (existing && dedupe !== "allow") {
        const next: Toast = {
          ...data,
          id: existing.id,
          createdAt: existing.createdAt,
          version: existing.version + 1,
          dismissed: false,
        };
        toasts = toasts.map((t) => (t.id === existing.id ? next : t));
        emit();
        return existing.id;
      }

      const id = requested !== undefined && !existing ? requested : `${prefix}${++counter}`;
      toasts = [...toasts, { ...data, id, createdAt: Date.now(), version: 0, dismissed: false }];
      emit();
      return id;
    },

    update(id, patch) {
      const current = store.get(id);
      if (!current) return false;
      const next: Toast = { ...current, ...patch, version: current.version + 1 };
      toasts = toasts.map((t) => (t.id === id ? next : t));
      emit();
      return true;
    },

    dismiss(id, reason = "programmatic") {
      const targets = toasts.filter((t) => !t.dismissed && (id === undefined || t.id === id));
      if (targets.length === 0) return;

      const ids = new Set(targets.map((t) => t.id));
      // Nothing is mounted to play an exit animation, so release the toasts now.
      toasts =
        listeners.size === 0
          ? toasts.filter((t) => !ids.has(t.id))
          : toasts.map((t) => (ids.has(t.id) ? { ...t, dismissed: true } : t));

      if (historyLimit > 0) {
        const now = Date.now();
        const entries = targets.map((toast) => ({ toast, dismissedAt: now, reason }));
        history = [...entries.reverse(), ...history].slice(0, historyLimit);
      }
      emit();

      for (const toast of targets) {
        toast.onDismiss?.(toast, reason);
        if (reason === "timeout") toast.onAutoClose?.(toast);
      }
    },

    remove(id) {
      if (!store.get(id)) return;
      toasts = toasts.filter((t) => t.id !== id);
      emit();
    },

    setHistoryLimit(limit) {
      historyLimit = Math.max(0, limit);
      if (history.length > historyLimit) {
        history = history.slice(0, historyLimit);
        emit();
      }
    },

    clearHistory() {
      if (history.length === 0) return;
      history = [];
      emit();
    },
  };

  return store;
}
