import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { DismissReason, Toast, ToastButton, ToastClassNames, ToastId } from "../core/types";
import { useAnnounce } from "./announcer";
import { cx } from "./cx";
import type { ToastIcons } from "./icons";
import { Progress } from "./progress";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Matches `--tl-exit-duration` in the CSS. */
export const EXIT_MS = 200;
const SWIPE_DISTANCE = 45;
/** px per ms. A quick flick dismisses even when short. */
const SWIPE_VELOCITY = 0.11;
const AXIS_LOCK = 4;

export interface ToastLayout {
  offset: number;
  scale: number;
  /** Unknown until measured. */
  height?: number;
}

export interface ToastDefaults {
  className?: string;
  classNames?: ToastClassNames;
  style?: CSSProperties;
  unstyled?: boolean;
  closeButton: boolean;
  richColors: boolean;
}

export interface ToastItemProps {
  toast: Toast;
  index: number;
  queued: boolean;
  duration: number;
  layout: ToastLayout;
  expanded: boolean;
  y: "top" | "bottom";
  x: "left" | "center" | "right";
  swipeToDismiss: boolean;
  icons: Required<ToastIcons>;
  defaults: ToastDefaults;
  onHeight: (id: ToastId, height: number | null) => void;
  onDismiss: (id: ToastId, reason: DismissReason) => void;
  onRemove: (id: ToastId) => void;
  onSwipeChange: (swiping: boolean) => void;
  onFocusLost: () => void;
}

type SwipeOut = "up" | "down" | "left" | "right";

interface Drag {
  pointerId: number;
  x: number;
  y: number;
  time: number;
  axis: "x" | "y" | null;
}

export function ToastItem({
  toast,
  index,
  queued,
  duration,
  layout,
  expanded,
  y,
  x,
  swipeToDismiss,
  icons,
  defaults,
  onHeight,
  onDismiss,
  onRemove,
  onSwipeChange,
  onFocusLost,
}: ToastItemProps) {
  const ref = useRef<HTMLLIElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const lastAnnounced = useRef("");
  const [mounted, setMounted] = useState(false);
  const [swiping, setSwiping] = useState(false);
  const [swipeOut, setSwipeOut] = useState<SwipeOut | null>(null);
  const announce = useAnnounce();

  const { id, dismissed } = toast;
  const dismissible = toast.dismissible !== false;
  // The icon animates only when the type changes, e.g. loading to success.
  const firstType = useRef(toast.type);

  // An exiting toast keeps the place it had, while the rest of the stack moves.
  const last = useRef({ layout, index });
  if (index >= 0) last.current = { layout, index };
  const shown = last.current.layout;
  const shownIndex = last.current.index;

  useIsomorphicLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const measure = () => onHeight(id, body.offsetHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return () => onHeight(id, null);
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    return () => {
      observer.disconnect();
      onHeight(id, null);
    };
  }, [id, onHeight]);

  // Reading layout above commits the start style, so this flip runs the enter transition.
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!dismissed) return;
    if (ref.current?.contains(document.activeElement)) onFocusLost();
    const timer = setTimeout(() => onRemove(id), EXIT_MS);
    return () => clearTimeout(timer);
  }, [dismissed, id, onRemove, onFocusLost]);

  // Announce what changed in words, not every progress tick.
  useEffect(() => {
    if (queued || dismissed) return;
    const text = toast.render
      ? (bodyRef.current?.textContent ?? "")
      : [titleRef.current?.textContent, toast.progress === undefined ? descriptionRef.current?.textContent : ""]
          .filter(Boolean)
          .join(". ");
    if (text === lastAnnounced.current) return;
    lastAnnounced.current = text;
    announce(text, toast.important === true);
  });

  const setSwipe = (sx: number, sy: number) => {
    ref.current?.style.setProperty("--tl-swipe-x", `${sx}px`);
    ref.current?.style.setProperty("--tl-swipe-y", `${sy}px`);
  };

  const towardEdge = (axis: "x" | "y", sign: number) =>
    axis === "y" ? sign === (y === "bottom" ? 1 : -1) : x === "center" || sign === (x === "left" ? -1 : 1);

  const onPointerDown = (event: PointerEvent<HTMLLIElement>) => {
    if (!swipeToDismiss || !dismissible || dismissed || drag.current || event.button !== 0) return;
    if ((event.target as HTMLElement).closest("button, a, input, textarea, select")) return;
    drag.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      axis: null,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLLIElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < AXIS_LOCK) return;
      current.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setSwiping(true);
      onSwipeChange(true);
    }
    const amount = current.axis === "x" ? dx : dy;
    // Away from the edge the toast resists instead of stopping dead.
    const moved = towardEdge(current.axis, Math.sign(amount)) ? amount : amount / (1 + Math.abs(amount) / 24);
    setSwipe(current.axis === "x" ? moved : 0, current.axis === "y" ? moved : 0);
  };

  const endDrag = (event: PointerEvent<HTMLLIElement>, cancelled: boolean) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    if (!current.axis) return;
    setSwiping(false);
    onSwipeChange(false);

    const amount = current.axis === "x" ? event.clientX - current.x : event.clientY - current.y;
    const velocity = Math.abs(amount) / Math.max(1, event.timeStamp - current.time);
    const flung = Math.abs(amount) >= SWIPE_DISTANCE || velocity > SWIPE_VELOCITY;
    if (!cancelled && amount !== 0 && towardEdge(current.axis, Math.sign(amount)) && flung) {
      setSwipeOut(current.axis === "x" ? (amount > 0 ? "right" : "left") : amount > 0 ? "down" : "up");
      onDismiss(id, "swipe");
    } else {
      setSwipe(0, 0);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLLIElement>) => {
    if (event.key !== "Escape" || !dismissible) return;
    event.stopPropagation();
    onDismiss(id, "user");
  };

  const press = (button: ToastButton, reason: DismissReason) => (event: MouseEvent<HTMLButtonElement>) => {
    button.onClick(event);
    if (!event.defaultPrevented) onDismiss(id, reason);
  };

  const names = (key: keyof ToastClassNames) => cx(defaults.classNames?.[key], toast.classNames?.[key]);
  const icon = toast.icon !== undefined ? toast.icon : icons[toast.type];
  const showClose = (toast.closeButton ?? defaults.closeButton) && dismissible;
  const showCountdown = toast.countdown && Number.isFinite(duration) && !queued;

  const style = {
    "--tl-offset": `${shown.offset}px`,
    "--tl-scale": shown.scale,
    "--tl-height": shown.height === undefined ? undefined : `${shown.height}px`,
    zIndex: 1000 - shownIndex,
    ...defaults.style,
    ...toast.style,
  } as CSSProperties;

  return (
    <li
      ref={ref}
      className={cx("tl-toast", defaults.className, toast.className, names("toast"))}
      style={style}
      tabIndex={queued ? -1 : 0}
      aria-hidden={queued || undefined}
      data-tl-toast=""
      data-type={toast.type}
      data-mounted={mounted}
      data-removed={dismissed}
      data-front={index === 0}
      data-queued={queued}
      data-expanded={expanded}
      data-swiping={swiping}
      data-swipe-out={swipeOut ?? undefined}
      data-styled={!(toast.unstyled ?? defaults.unstyled)}
      data-rich-colors={toast.richColors ?? defaults.richColors}
      data-custom={toast.render ? "" : undefined}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => endDrag(event, false)}
      onPointerCancel={(event) => endDrag(event, true)}
    >
      <div ref={bodyRef} className="tl-body">
        {toast.render ? (
          toast.render(id)
        ) : (
          <>
            {icon ? (
              <span
                key={`icon-${toast.type}`}
                className={cx("tl-icon", names("icon"))}
                data-swap={toast.type !== firstType.current || undefined}
                aria-hidden="true"
              >
                {icon}
              </span>
            ) : null}
            <div
              key={`content-${toast.type}`}
              className={cx("tl-content", names("content"))}
              data-swap={toast.type !== firstType.current || undefined}
            >
              {toast.title != null && toast.title !== "" ? (
                <div ref={titleRef} className={cx("tl-title", names("title"))}>
                  {toast.title}
                </div>
              ) : null}
              {toast.description ? (
                <div ref={descriptionRef} className={cx("tl-description", names("description"))}>
                  {toast.description}
                </div>
              ) : null}
              {toast.progress !== undefined ? <Progress value={toast.progress} className={names("progress")} /> : null}
            </div>
            {toast.cancel || toast.action ? (
              <div className={cx("tl-actions", names("actions"))}>
                {toast.cancel ? (
                  <button
                    type="button"
                    className={cx("tl-button", names("cancelButton"))}
                    data-cancel=""
                    onClick={press(toast.cancel, "user")}
                  >
                    {toast.cancel.label}
                  </button>
                ) : null}
                {toast.action ? (
                  <button
                    type="button"
                    className={cx("tl-button", names("actionButton"))}
                    data-action=""
                    onClick={press(toast.action, "action")}
                  >
                    {toast.action.label}
                  </button>
                ) : null}
              </div>
            ) : null}
          </>
        )}
        {showCountdown ? (
          <div
            key={`${toast.version}:${duration}`}
            className="tl-countdown"
            style={{ animationDuration: `${duration}ms` }}
            aria-hidden="true"
          />
        ) : null}
      </div>
      {showClose ? (
        <button
          type="button"
          className={cx("tl-close", names("closeButton"))}
          aria-label="Close notification"
          onClick={() => onDismiss(id, "user")}
        >
          {icons.close}
        </button>
      ) : null}
    </li>
  );
}
