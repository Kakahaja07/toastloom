import { useSyncExternalStore } from "react";
import type { ToastStore } from "../core/store";
import type { ToastHistoryEntry } from "../core/types";
import { useResolvedStore } from "./context";

const EMPTY: readonly ToastHistoryEntry[] = [];
const getServerSnapshot = () => EMPTY;

/** Dismissed toasts, newest first. Empty until history is turned on with `toast.enableHistory()`. */
export function useToastHistory(store?: ToastStore) {
  const resolved = useResolvedStore(store);
  const history = useSyncExternalStore(resolved.subscribe, resolved.getHistory, getServerSnapshot);
  return { history, clear: resolved.clearHistory };
}
