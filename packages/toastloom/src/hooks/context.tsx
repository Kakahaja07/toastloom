import { createContext, type ReactNode, useContext } from "react";
import type { ToastStore } from "../core/store";
import { defaultStore } from "../core/toast";

const StoreContext = createContext<ToastStore | null>(null);

/** Gives the hooks below a store of your own, e.g. one per test or per micro-frontend. */
export function ToastProvider({ store, children }: { store: ToastStore; children: ReactNode }) {
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

/** The explicit store, else the nearest `ToastProvider`, else the global store. */
export function useResolvedStore(store?: ToastStore): ToastStore {
  const fromContext = useContext(StoreContext);
  return store ?? fromContext ?? defaultStore;
}
