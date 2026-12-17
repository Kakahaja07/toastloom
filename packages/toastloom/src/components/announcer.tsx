import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";

type Announce = (text: string, assertive: boolean) => void;
interface Message {
  key: number;
  text: string;
  assertive: boolean;
}

const AnnounceContext = createContext<Announce>(() => {});
export const useAnnounce = () => useContext(AnnounceContext);

const CLEAR_AFTER = 7000;

/**
 * Two live regions that exist before any toast does, so screen readers pick up
 * every message. Toasts themselves stay out of the live regions.
 */
export function Announcer({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const nextKey = useRef(0);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const announce = useCallback<Announce>((text, assertive) => {
    if (!text) return;
    const key = nextKey.current++;
    setMessages((prev) => [...prev, { key, text, assertive }]);
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setMessages((prev) => prev.filter((m) => m.key !== key));
    }, CLEAR_AFTER);
    timers.current.add(timer);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending) clearTimeout(timer);
    };
  }, []);

  const region = (assertive: boolean) => (
    <div className="tl-sr-only" aria-live={assertive ? "assertive" : "polite"} aria-atomic="false">
      {messages
        .filter((m) => m.assertive === assertive)
        .map((m) => (
          <p key={m.key}>{m.text}</p>
        ))}
    </div>
  );

  return (
    <AnnounceContext.Provider value={announce}>
      {region(false)}
      {region(true)}
      {children}
    </AnnounceContext.Provider>
  );
}
