import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EXIT_MS } from "../src/components/toast-item";
import { Toaster, type ToasterProps } from "../src/components/toaster";
import { createToastStore } from "../src/core/store";
import { createToastApi } from "../src/core/toast";
import type { ToastPosition } from "../src/core/types";
import { ToastProvider } from "../src/hooks/context";
import { useToaster } from "../src/hooks/use-toaster";

const setup = (props: Partial<ToasterProps> = {}) => {
  const store = createToastStore();
  const toast = createToastApi(store);
  const utils = render(<Toaster store={store} {...props} />);
  return { store, toast, ...utils };
};

// jsdom has no PointerEvent; without it fireEvent drops clientX/clientY.
if (typeof window !== "undefined" && !("PointerEvent" in window)) {
  class PointerEventPolyfill extends MouseEvent {
    pointerId: number;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 0;
    }
  }
  Object.assign(window, { PointerEvent: PointerEventPolyfill });
}

const toasts = () => Array.from(document.querySelectorAll<HTMLElement>("[data-tl-toast]"));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("<Toaster>", () => {
  it("renders a toast with title, description and type icon", () => {
    const { toast } = setup();
    act(() => {
      toast.success("Changes saved", { description: "Your changes have been saved." });
    });
    expect(screen.getByText("Changes saved")).toBeTruthy();
    expect(screen.getByText("Your changes have been saved.")).toBeTruthy();
    const [el] = toasts();
    expect(el?.dataset.type).toBe("success");
    expect(el?.querySelector(".tl-icon svg")).toBeTruthy();
  });

  it("announces toasts through polite and assertive live regions", () => {
    const { toast } = setup();
    act(() => {
      toast("File deleted", { description: "Moved to trash." });
      toast.error("Payment failed", { important: true });
    });
    const polite = document.querySelector('[aria-live="polite"]');
    const assertive = document.querySelector('[aria-live="assertive"]');
    expect(polite?.textContent).toContain("File deleted. Moved to trash.");
    expect(assertive?.textContent).toContain("Payment failed");
    expect(polite?.textContent).not.toContain("Payment failed");
  });

  it("closes on its own after the duration, then leaves the DOM", () => {
    const { toast, store } = setup({ duration: 1000 });
    act(() => {
      toast("Bye");
    });
    act(() => vi.advanceTimersByTime(999));
    expect(toasts()[0]?.dataset.removed).toBe("false");
    act(() => vi.advanceTimersByTime(1));
    expect(toasts()[0]?.dataset.removed).toBe("true");
    act(() => vi.advanceTimersByTime(EXIT_MS));
    expect(toasts()).toHaveLength(0);
    expect(store.getSnapshot()).toHaveLength(0);
  });

  it("pauses while hovered and while focused", () => {
    const { toast } = setup({ duration: 1000 });
    act(() => {
      toast("Stay");
    });
    const list = document.querySelector("ol") as HTMLElement;
    fireEvent.mouseEnter(list);
    act(() => vi.advanceTimersByTime(5000));
    expect(toasts()[0]?.dataset.removed).toBe("false");
    fireEvent.mouseLeave(list);

    act(() => toasts()[0]?.focus());
    act(() => vi.advanceTimersByTime(5000));
    expect(toasts()[0]?.dataset.removed).toBe("false");
    act(() => toasts()[0]?.blur());
    act(() => vi.advanceTimersByTime(1000));
    expect(toasts()[0]?.dataset.removed).toBe("true");
  });

  it("keeps loading toasts open until they are updated", () => {
    const { toast } = setup({ duration: 1000 });
    let id: string | number = "";
    act(() => {
      id = toast.loading("Uploading");
    });
    act(() => vi.advanceTimersByTime(60_000));
    expect(toasts()[0]?.dataset.removed).toBe("false");
    act(() => {
      toast.update(id, { type: "success", title: "Uploaded" });
    });
    act(() => vi.advanceTimersByTime(1000));
    expect(toasts()[0]?.dataset.removed).toBe("true");
  });

  it("runs the action and closes, unless the handler prevents it", () => {
    const { toast } = setup();
    const undo = vi.fn();
    const keep = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    act(() => {
      toast("File deleted", { action: { label: "Undo", onClick: undo } });
      toast("Draft", { action: { label: "Keep", onClick: keep } });
    });
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(undo).toHaveBeenCalledTimes(1);
    const byTitle = (t: string) => toasts().find((el) => el.textContent?.includes(t));
    expect(byTitle("File deleted")?.dataset.removed).toBe("true");
    expect(byTitle("Draft")?.dataset.removed).toBe("false");
  });

  it("runs onAutoClose for an undo that was not used", () => {
    const { toast } = setup({ duration: 6000 });
    const commit = vi.fn();
    act(() => {
      toast("File deleted", { action: { label: "Undo", onClick: () => {} }, onAutoClose: commit });
    });
    act(() => vi.advanceTimersByTime(6000));
    expect(commit).toHaveBeenCalledTimes(1);
  });

  it("closes with the close button and with Escape", () => {
    const { toast } = setup({ closeButton: true });
    act(() => {
      toast("One");
      toast("Two");
    });
    fireEvent.click(screen.getAllByRole("button", { name: "Close notification" })[0] as HTMLElement);
    const open = toasts().filter((el) => el.dataset.removed === "false");
    expect(open).toHaveLength(1);
    fireEvent.keyDown(open[0] as HTMLElement, { key: "Escape" });
    expect(toasts().filter((el) => el.dataset.removed === "false")).toHaveLength(0);
  });

  it("does not offer dismissal for dismissible: false", () => {
    const { toast } = setup({ closeButton: true });
    act(() => {
      toast("Required", { dismissible: false });
    });
    expect(screen.queryByRole("button", { name: "Close notification" })).toBeNull();
    fireEvent.keyDown(toasts()[0] as HTMLElement, { key: "Escape" });
    expect(toasts()[0]?.dataset.removed).toBe("false");
  });

  it.each<ToastPosition>(["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"])(
    "places toasts at %s",
    (position) => {
      const { toast } = setup({ position });
      act(() => {
        toast("Here");
      });
      const list = document.querySelector("ol") as HTMLElement;
      const [y, x] = position.split("-");
      expect(list.dataset.yPosition).toBe(y);
      expect(list.dataset.xPosition).toBe(x);
    },
  );

  it("gives toasts with their own position their own stack", () => {
    const { toast } = setup();
    act(() => {
      toast("Default");
      toast("Top", { position: "top-center" });
    });
    expect(document.querySelectorAll("ol")).toHaveLength(2);
  });

  it("sets the theme", () => {
    const { toast } = setup({ theme: "dark" });
    act(() => {
      toast("Dark");
    });
    expect((document.querySelector("ol") as HTMLElement).dataset.theme).toBe("dark");
  });

  it("queues toasts past visibleToasts and shows them as others leave", () => {
    const { toast } = setup({ visibleToasts: 2, duration: 1000 });
    act(() => {
      toast("1");
      toast("2");
      toast("3");
    });
    const queued = () =>
      toasts()
        .filter((el) => el.dataset.queued === "true")
        .map((el) => el.textContent);
    expect(queued()).toEqual(["1"]);
    expect(
      toasts()
        .find((el) => el.textContent === "1")
        ?.getAttribute("aria-hidden"),
    ).toBe("true");

    // Queued toasts hold no timer: "1" outlives the first two.
    act(() => vi.advanceTimersByTime(1000));
    act(() => vi.advanceTimersByTime(EXIT_MS));
    expect(queued()).toEqual([]);
    expect(toasts().map((el) => el.textContent)).toEqual(["1"]);
  });

  it("routes toasts to the toaster with the matching id", () => {
    const store = createToastStore();
    const toast = createToastApi(store);
    render(
      <>
        <Toaster store={store} />
        <Toaster store={store} id="sidebar" position="top-left" />
      </>,
    );
    act(() => {
      toast("Main");
      toast("Side", { toasterId: "sidebar" });
    });
    const lists = Array.from(document.querySelectorAll("ol"));
    expect(lists.map((l) => [l.dataset.yPosition, l.textContent])).toEqual([
      ["bottom", "Main"],
      ["top", "Side"],
    ]);
  });

  it("renders custom content inside the toast shell", () => {
    const { toast } = setup();
    act(() => {
      toast.custom((id) => (
        <div>
          <strong>New message</strong>
          <button type="button" onClick={() => toast.dismiss(id)}>
            Dismiss
          </button>
        </div>
      ));
    });
    expect(toasts()[0]?.dataset.custom).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(toasts()[0]?.dataset.removed).toBe("true");
  });

  it("renders a progress bar with its value", () => {
    const { toast } = setup();
    let id: string | number = "";
    act(() => {
      id = toast.progress("Uploading video", { progress: 45 });
      toast.progress("Preparing");
    });
    const [determinate, indeterminate] = screen.getAllByRole("progressbar");
    expect(indeterminate?.getAttribute("aria-valuenow")).toBe("45");
    expect(determinate?.getAttribute("aria-valuenow")).toBeNull();
    act(() => {
      toast.update(id, { progress: 80 });
    });
    expect(screen.getAllByRole("progressbar")[1]?.getAttribute("aria-valuenow")).toBe("80");
  });

  it("focuses the newest toast with Alt+T and returns focus when it closes", () => {
    const { toast } = setup();
    const outside = document.createElement("button");
    document.body.append(outside);
    outside.focus();
    act(() => {
      toast("Hotkey");
    });
    fireEvent.keyDown(document, { altKey: true, code: "KeyT" });
    expect(document.activeElement).toBe(toasts()[0]);
    fireEvent.keyDown(toasts()[0] as HTMLElement, { key: "Escape" });
    expect(document.activeElement).toBe(outside);
    outside.remove();
  });

  it("dismisses on a swipe toward the edge but not away from it", () => {
    const { toast } = setup({ position: "bottom-right" });
    act(() => {
      toast("Swipe me");
    });
    const el = toasts()[0] as HTMLElement;
    const swipe = (dy: number) => {
      fireEvent.pointerDown(el, { pointerId: 1, button: 0, clientX: 0, clientY: 0 });
      fireEvent.pointerMove(el, { pointerId: 1, clientX: 0, clientY: dy / 2 });
      fireEvent.pointerUp(el, { pointerId: 1, clientX: 0, clientY: dy });
    };
    swipe(-200);
    expect(el.dataset.removed).toBe("false");
    swipe(200);
    expect(el.dataset.removed).toBe("true");
    expect(el.dataset.swipeOut).toBe("down");
  });
});

function Mine() {
  const { stacks, dismiss } = useToaster({ duration: 500 });
  return (
    <ul>
      {stacks.flatMap((s) =>
        s.items.map(({ toast: t }) => (
          <li key={t.id} data-dismissed={t.dismissed}>
            {t.title}
            <button type="button" onClick={() => dismiss(t.id)}>
              Close
            </button>
          </li>
        )),
      )}
    </ul>
  );
}

describe("headless", () => {
  it("drives a custom toaster with useToaster", () => {
    const store = createToastStore();
    const toast = createToastApi(store);
    render(
      <ToastProvider store={store}>
        <Mine />
      </ToastProvider>,
    );
    act(() => {
      toast("Headless");
    });
    expect(screen.getByText("Headless")).toBeTruthy();
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByText("Headless").getAttribute("data-dismissed")).toBe("true");
  });
});
