import { isValidElement, type ReactNode } from "react";
import { createToastStore, type ToastStore } from "./store";
import type { ToastHistoryEntry, ToastId, ToastOptions, ToastRender, ToastType, ToastUpdate } from "./types";

/** A title, or a title with options, for one state of `toast.promise()`. */
export type PromiseToastData = ToastOptions & { title: ReactNode };
export type PromiseMessage<V> = ReactNode | PromiseToastData | ((value: V) => ReactNode | PromiseToastData);

export interface PromiseOptions<T> extends Omit<ToastOptions, "progress"> {
  loading: ReactNode | PromiseToastData;
  /** Omit to close the toast when the promise resolves. */
  success?: PromiseMessage<T>;
  /** Omit to close the toast when the promise rejects. */
  error?: PromiseMessage<unknown>;
  finally?: () => void;
}

export interface PromiseHandle<T> {
  id: ToastId;
  /** The original promise, for awaiting its result. */
  unwrap: () => Promise<T>;
}

type Shortcut = (message: ReactNode, options?: ToastOptions) => ToastId;

export interface ToastApi extends Shortcut {
  success: Shortcut;
  error: Shortcut;
  warning: Shortcut;
  info: Shortcut;
  loading: Shortcut;
  /** A toast with a progress bar. `progress: null` (the default) is indeterminate. */
  progress: Shortcut;
  promise<T>(promise: Promise<T> | (() => Promise<T>), options: PromiseOptions<T>): PromiseHandle<T>;
  /** Your own markup inside the toast shell. Timers, swipe and focus still work. */
  custom(render: ToastRender, options?: ToastOptions): ToastId;
  update(id: ToastId, patch: ToastUpdate): boolean;
  /** Without an id, dismisses every toast. */
  dismiss(id?: ToastId): void;
  dismissAll(): void;
  /** Keep the last `limit` dismissed toasts. Off by default; `0` turns it off. */
  enableHistory(limit?: number): void;
  getHistory(): readonly ToastHistoryEntry[];
  clearHistory(): void;
  readonly store: ToastStore;
}

const isToastData = (value: unknown): value is PromiseToastData =>
  typeof value === "object" && value !== null && !isValidElement(value) && "title" in value;

const toData = (message: ReactNode | PromiseToastData): PromiseToastData =>
  isToastData(message) ? message : { title: message };

export function createToastApi(store: ToastStore = createToastStore()): ToastApi {
  const make =
    (type: ToastType): Shortcut =>
    (message, options) =>
      store.add({ ...options, type, title: message });

  const progress: Shortcut = (message, options) =>
    store.add({ progress: null, ...options, type: "default", title: message });

  function promise<T>(
    input: Promise<T> | (() => Promise<T>),
    { loading, success, error, finally: onFinally, ...options }: PromiseOptions<T>,
  ): PromiseHandle<T> {
    let pending: Promise<T>;
    try {
      pending = Promise.resolve(typeof input === "function" ? input() : input);
    } catch (reason) {
      pending = Promise.reject(reason);
    }

    const id = store.add({ ...options, ...toData(loading), type: "loading" });

    const settle = <V>(type: ToastType, message: PromiseMessage<V> | undefined, value: V) => {
      const current = store.get(id);
      // The user closed it while waiting: don't bring it back.
      if (!current || current.dismissed) return;
      if (message === undefined) {
        store.dismiss(id);
        return;
      }
      const resolved = typeof message === "function" ? message(value) : message;
      const { id: _ignored, dedupe: _dedupe, ...data } = toData(resolved);
      store.update(id, { description: options.description, icon: options.icon, ...data, type });
    };

    pending
      .then(
        (value) => settle("success", success, value),
        (reason: unknown) => settle("error", error, reason),
      )
      .finally(onFinally);

    return { id, unwrap: () => pending };
  }

  return Object.assign(make("default"), {
    success: make("success"),
    error: make("error"),
    warning: make("warning"),
    info: make("info"),
    loading: make("loading"),
    progress,
    promise,
    custom: (render: ToastRender, options?: ToastOptions) => store.add({ ...options, type: "default", render }),
    update: (id: ToastId, patch: ToastUpdate) => store.update(id, patch),
    dismiss: (id?: ToastId) => store.dismiss(id),
    dismissAll: () => store.dismiss(),
    enableHistory: (limit = 50) => store.setHistoryLimit(limit),
    getHistory: () => store.getHistory(),
    clearHistory: () => store.clearHistory(),
    store,
  });
}

/** The store behind the global `toast()` and every `<Toaster>` without a `store` prop. */
export const defaultStore = createToastStore();
export const toast: ToastApi = createToastApi(defaultStore);
