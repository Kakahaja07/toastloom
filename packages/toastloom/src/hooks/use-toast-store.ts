import { useMemo, useSyncExternalStore } from "react";
import type { ToastStore } from "../core/store";
import type { DismissReason, Toast, ToastId, ToastUpdate } from "../core/types";
import { useResolvedStore } from "./context";

const EMPTY: readonly Toast[] = [];
const getServerSnapshot = () => EMPTY;

/** Every toast in the store, kept in sync with React. Renders nothing on the server. */
export function useToastStore(store?: ToastStore) {
  const resolved = useResolvedStore(store);
  const toasts = useSyncExternalStore(resolved.subscribe, resolved.getSnapshot, getServerSnapshot);

  const actions = useMemo(
    () => ({
      dismiss: (id?: ToastId, reason: DismissReason = "user") => resolved.dismiss(id, reason),
      update: (id: ToastId, patch: ToastUpdate) => resolved.update(id, patch),
      remove: (id: ToastId) => resolved.remove(id),
    }),
    [resolved],
  );

  return { toasts, store: resolved, ...actions };
}
