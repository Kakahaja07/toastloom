import { type CSSProperties, type FocusEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ToastStore } from "../core/store";
import type { DismissReason, ToastClassNames, ToastId, ToastPosition } from "../core/types";
import { type ToastStack, useToaster } from "../hooks/use-toaster";
import { Announcer } from "./announcer";
import { cx } from "./cx";
import { defaultIcons, type ToastIcons } from "./icons";
import { type ToastDefaults, ToastItem, type ToastLayout } from "./toast-item";

/** How far each toast behind the front one peeks out of a collapsed stack. */
const PEEK = 14;
const SCALE_STEP = 0.05;

export interface ToasterProps {
  /** Shows only toasts created with this `toasterId`. */
  id?: string;
  /** A store from `createToastStore()`. Defaults to the global one behind `toast()`. */
  store?: ToastStore;
  /** Default `"bottom-right"`. A toast's own `position` wins. */
  position?: ToastPosition;
  /** Default `"light"`. `"system"` follows `prefers-color-scheme`. */
  theme?: "light" | "dark" | "system";
  /** Default 4000 ms. */
  duration?: number;
  /** Toasts on screen per position. The rest queue. Default 3. */
  visibleToasts?: number;
  closeButton?: boolean;
  /** Tinted backgrounds for success, error, warning and info. */
  richColors?: boolean;
  /** Keep stacks spread out instead of only on hover or keyboard focus. */
  expand?: boolean;
  /** Default true. Keyboard focus always pauses. */
  pauseOnHover?: boolean;
  /** Default true. */
  swipeToDismiss?: boolean;
  /** Space between spread-out toasts, in px. Default 14. */
  gap?: number;
  /** Distance from the viewport edge. Default 24px. */
  offset?: number | string;
  /** Distance from the edge below 600px wide. Default 16px. */
  mobileOffset?: number | string;
  /** Text direction. Inherits from the page when unset. */
  dir?: "ltr" | "rtl" | "auto";
  /** Keys that move focus to the newest toast. Default Alt+T. `[]` turns it off. */
  hotkey?: string[];
  /** Label for the notifications region. Default "Notifications". */
  containerAriaLabel?: string;
  className?: string;
  style?: CSSProperties;
  /** Defaults for every toast in this toaster. */
  toastOptions?: {
    className?: string;
    classNames?: ToastClassNames;
    style?: CSSProperties;
    unstyled?: boolean;
    closeButton?: boolean;
  };
  /** Replace any built-in icon. `null` removes it. */
  icons?: ToastIcons;
}

const DEFAULT_HOTKEY = ["altKey", "KeyT"];
const toLength = (value: number | string) => (typeof value === "number" ? `${value}px` : value);

export function Toaster({
  id: toasterId,
  store,
  position = "bottom-right",
  theme = "light",
  duration = 4000,
  visibleToasts = 3,
  closeButton = false,
  richColors = false,
  expand = false,
  pauseOnHover = true,
  swipeToDismiss = true,
  gap = 14,
  offset = 24,
  mobileOffset = 16,
  dir,
  hotkey = DEFAULT_HOTKEY,
  containerAriaLabel = "Notifications",
  className,
  style,
  toastOptions,
  icons,
}: ToasterProps) {
  const toaster = useToaster({ store, toasterId, visibleToasts, duration, position });
  const sectionRef = useRef<HTMLElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const hotkeyId = hotkey.join("+");

  useEffect(() => {
    if (!hotkeyId) return;
    const keys = hotkeyId.split("+");
    const onKeyDown = (event: KeyboardEvent) => {
      const hit = keys.every(
        (key) => (event as unknown as Record<string, unknown>)[key] === true || event.code === key,
      );
      if (!hit) return;
      const newest = sectionRef.current?.querySelector<HTMLElement>(
        '[data-tl-toast][data-queued="false"][data-removed="false"]',
      );
      if (!newest) return;
      event.preventDefault();
      if (!sectionRef.current?.contains(document.activeElement)) {
        returnFocus.current = document.activeElement as HTMLElement | null;
      }
      newest.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [hotkeyId]);

  // When the focused toast leaves, focus the next one, or go back where the user was.
  const onFocusLost = useCallback(() => {
    const next = sectionRef.current?.querySelector<HTMLElement>(
      '[data-tl-toast][data-queued="false"][data-removed="false"]',
    );
    if (next) next.focus();
    else if (returnFocus.current?.isConnected) returnFocus.current.focus();
  }, []);

  const mergedIcons = useMemo(() => ({ ...defaultIcons, ...icons }), [icons]);
  const defaults: ToastDefaults = {
    ...toastOptions,
    closeButton: toastOptions?.closeButton ?? closeButton,
    richColors,
  };

  const hotkeyLabel = hotkey.join("+").replace(/Key/g, "").replace(/Digit/g, "");

  return (
    <section
      ref={sectionRef}
      className="tl-region"
      aria-label={hotkeyLabel ? `${containerAriaLabel} ${hotkeyLabel}` : containerAriaLabel}
      tabIndex={-1}
    >
      <Announcer>
        {toaster.stacks.map((stack) => (
          <Stack
            key={stack.position}
            stack={stack}
            theme={theme}
            expand={expand}
            gap={gap}
            offset={toLength(offset)}
            mobileOffset={toLength(mobileOffset)}
            dir={dir}
            visibleToasts={visibleToasts}
            paused={toaster.paused}
            pauseOnHover={pauseOnHover}
            swipeToDismiss={swipeToDismiss}
            icons={mergedIcons}
            defaults={defaults}
            className={className}
            style={style}
            pause={toaster.pause}
            resume={toaster.resume}
            dismiss={toaster.dismiss}
            remove={toaster.remove}
            onFocusLost={onFocusLost}
          />
        ))}
      </Announcer>
    </section>
  );
}

interface StackProps {
  stack: ToastStack;
  theme: NonNullable<ToasterProps["theme"]>;
  expand: boolean;
  gap: number;
  offset: string;
  mobileOffset: string;
  dir?: ToasterProps["dir"];
  visibleToasts: number;
  paused: boolean;
  pauseOnHover: boolean;
  swipeToDismiss: boolean;
  icons: Required<ToastIcons>;
  defaults: ToastDefaults;
  className?: string;
  style?: CSSProperties;
  pause: (reason: string) => void;
  resume: (reason: string) => void;
  dismiss: (id: ToastId, reason: DismissReason) => void;
  remove: (id: ToastId) => void;
  onFocusLost: () => void;
}

function Stack({
  stack,
  theme,
  expand,
  gap,
  offset,
  mobileOffset,
  dir,
  visibleToasts,
  paused,
  pauseOnHover,
  swipeToDismiss,
  icons,
  defaults,
  className,
  style,
  pause,
  resume,
  dismiss,
  remove,
  onFocusLost,
}: StackProps) {
  const { position, items } = stack;
  const [y, x] = position.split("-") as ["top" | "bottom", "left" | "center" | "right"];
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const expanded = expand || hovered || keyboardFocus;

  const hoverReason = `hover:${position}`;
  const focusReason = `focus:${position}`;
  const swipeReason = `swipe:${position}`;

  // A stack that unmounts under the pointer gets no mouseleave: release its pauses here.
  useEffect(
    () => () => {
      resume(hoverReason);
      resume(focusReason);
      resume(swipeReason);
    },
    [resume, hoverReason, focusReason, swipeReason],
  );

  const onHeight = useCallback((id: ToastId, height: number | null) => {
    const key = String(id);
    setHeights((prev) => {
      if (height === null) {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return prev[key] === height ? prev : { ...prev, [key]: height };
    });
  }, []);

  const onSwipeChange = useCallback(
    (swiping: boolean) => (swiping ? pause(swipeReason) : resume(swipeReason)),
    [pause, resume, swipeReason],
  );

  const front = items.find((item) => item.index === 0);
  const frontHeight = front ? heights[String(front.toast.id)] : undefined;

  let stacked = 0;
  const layouts = items.map((item): ToastLayout => {
    const own = heights[String(item.toast.id)];
    if (item.index < 0) return { offset: 0, scale: 1, height: own };
    if (expanded) {
      const layout = { offset: stacked, scale: 1, height: own };
      stacked += (own ?? 0) + gap;
      return layout;
    }
    // Queued toasts wait at the back of the stack, so they fade in from there.
    const depth = Math.min(item.index, Math.max(0, visibleToasts - 1));
    return {
      offset: depth * PEEK,
      scale: 1 - depth * SCALE_STEP,
      height: item.index === 0 ? own : (frontHeight ?? own),
    };
  });

  const onFocus = (event: FocusEvent<HTMLOListElement>) => {
    pause(focusReason);
    let visible = false;
    try {
      visible = event.target.matches(":focus-visible");
    } catch {
      // Older engines without :focus-visible.
    }
    if (visible) setKeyboardFocus(true);
  };

  const onBlur = (event: FocusEvent<HTMLOListElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setKeyboardFocus(false);
    resume(focusReason);
  };

  return (
    <ol
      className={cx("tl-toaster", className)}
      dir={dir}
      data-tl-toaster=""
      data-theme={theme}
      data-y-position={y}
      data-x-position={x}
      data-expanded={expanded}
      data-paused={paused}
      style={
        {
          "--tl-gap": `${gap}px`,
          "--tl-offset-edge": offset,
          "--tl-offset-mobile": mobileOffset,
          ...style,
        } as CSSProperties
      }
      onMouseEnter={() => {
        setHovered(true);
        if (pauseOnHover) pause(hoverReason);
      }}
      onMouseLeave={() => {
        setHovered(false);
        resume(hoverReason);
      }}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {items.map((item, i) => (
        <ToastItem
          key={item.toast.id}
          toast={item.toast}
          index={item.index}
          queued={item.queued}
          duration={item.duration}
          layout={layouts[i] as ToastLayout}
          expanded={expanded}
          y={y}
          x={x}
          swipeToDismiss={swipeToDismiss}
          icons={icons}
          defaults={defaults}
          onHeight={onHeight}
          onDismiss={dismiss}
          onRemove={remove}
          onSwipeChange={onSwipeChange}
          onFocusLost={onFocusLost}
        />
      ))}
    </ol>
  );
}
