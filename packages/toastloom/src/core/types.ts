import type { CSSProperties, ReactNode } from "react";

export type ToastId = string | number;

export type ToastType = "default" | "success" | "error" | "warning" | "info" | "loading";

export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

/** What happens when a toast is created with an `id` that is already on screen. */
export type DedupePolicy = "replace" | "ignore" | "allow";

export type DismissReason = "timeout" | "user" | "swipe" | "action" | "programmatic";

export interface ToastButton {
  label: ReactNode;
  /** Call `event.preventDefault()` to keep the toast open after the click. */
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export interface ToastClassNames {
  toast?: string;
  icon?: string;
  content?: string;
  title?: string;
  description?: string;
  actions?: string;
  actionButton?: string;
  cancelButton?: string;
  closeButton?: string;
  progress?: string;
}

export interface ToastOptions {
  id?: ToastId;
  /** Only used when `id` is set. Default `"replace"`. */
  dedupe?: DedupePolicy;
  description?: ReactNode;
  icon?: ReactNode;
  /** Milliseconds. `Infinity` keeps the toast open. Falls back to the Toaster's `duration`. */
  duration?: number;
  action?: ToastButton;
  cancel?: ToastButton;
  closeButton?: boolean;
  /** `false` hides the close button and blocks swipe and Escape dismissal. */
  dismissible?: boolean;
  /** Announce with `aria-live="assertive"`. Use for urgent errors only. */
  important?: boolean;
  /** `"high"` toasts are shown ahead of normal ones when the stack is full. */
  priority?: "normal" | "high";
  position?: ToastPosition;
  /** Route this toast to the `<Toaster id="...">` with the same id. */
  toasterId?: string;
  /** 0-100 for a determinate bar, `null` for an indeterminate one. */
  progress?: number | null;
  /** Show a bar that runs down with the auto-dismiss timer. */
  countdown?: boolean;
  richColors?: boolean;
  unstyled?: boolean;
  className?: string;
  classNames?: ToastClassNames;
  style?: CSSProperties;
  /** Called after any dismissal, including the timer. */
  onDismiss?: (toast: Toast, reason: DismissReason) => void;
  /** Called only when the timer closes the toast. Commit an undoable action here. */
  onAutoClose?: (toast: Toast) => void;
}

export type ToastRender = (id: ToastId) => ReactNode;

export interface Toast extends Omit<ToastOptions, "id" | "dedupe"> {
  id: ToastId;
  type: ToastType;
  title?: ReactNode;
  /** Set by `toast.custom()`. Replaces the default layout inside the toast shell. */
  render?: ToastRender;
  createdAt: number;
  /** Bumped on every update. Restarts the auto-dismiss timer. */
  version: number;
  /** True while the exit animation runs. */
  dismissed: boolean;
}

export type ToastUpdate = Partial<Omit<Toast, "id" | "createdAt" | "version" | "dismissed">>;

export interface ToastHistoryEntry {
  toast: Toast;
  dismissedAt: number;
  reason: DismissReason;
}
