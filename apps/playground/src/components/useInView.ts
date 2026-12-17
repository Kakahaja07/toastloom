import { type RefObject, useEffect, useRef, useState } from "react";

/** True while at least `amount` of the element is on screen. */
export function useInView<T extends Element>(amount = 0.35): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), {
      threshold: amount,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [amount]);

  return [ref, inView];
}
