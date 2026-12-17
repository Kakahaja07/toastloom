# Toastloom

Accessible toast notifications for React. Promise, undo, progress, queue and headless APIs, zero runtime dependencies.

[![npm version](https://img.shields.io/npm/v/toastloom.svg)](https://www.npmjs.com/package/toastloom)
[![npm downloads](https://img.shields.io/npm/dm/toastloom.svg)](https://www.npmjs.com/package/toastloom)
[![license](https://img.shields.io/npm/l/toastloom.svg)](https://github.com/Kakahaja07/toastloom/blob/main/LICENSE)
[![bundle size](https://img.shields.io/bundlephobia/minzip/toastloom)](https://bundlephobia.com/package/toastloom)

**[Live demo and playground](https://kakahaja07.github.io/toastloom/)** · **[npm](https://www.npmjs.com/package/toastloom)** · **[GitHub](https://github.com/Kakahaja07/toastloom)**

Built by [Prashant Sharma](https://hiprashant.com).

Toasts for React that handle promises, undo and progress, stack and queue on their own, and stay accessible. Zero runtime dependencies, about 6.5 KB of JS and 4 KB of CSS gzipped.

- One call: `toast.success("Saved")`, from anywhere, no hooks or context
- Promise, undo, progress and countdown toasts built in
- Queue, priority and deduplication by id
- Swipe, hover and focus pause, keyboard shortcut, screen reader announcements
- Light, dark and system themes; every value is a CSS variable
- Headless engine for your own design system
- TypeScript, React 18.2+ and 19, Next.js App Router ready

## Install

```bash
npm install toastloom
```

## Quick start

```tsx
import { Toaster, toast } from "toastloom";
import "toastloom/styles.css";

export default function App() {
  return (
    <>
      <Toaster position="bottom-right" />
      <button onClick={() => toast.success("Saved!")}>Save</button>
    </>
  );
}
```

Put `<Toaster />` once near the root. Call `toast()` from anywhere: event handlers, data hooks, plain modules.

## Toasts

```ts
toast("Event created");
toast.success("Payment successful");
toast.error("Something went wrong");
toast.warning("Storage is almost full");
toast.info("A new update is available");
toast.loading("Uploading files...");
```

Every call takes options and returns the toast's id:

```ts
toast("Your changes have been saved.", {
  description: "Mon, Dec 22 at 10:00 AM",
  duration: 6000, // Infinity keeps it open
  closeButton: true,
  important: true, // announce assertively; for urgent errors only
});
```

### Promises

One toast moves from loading to success or error. Messages can be functions of the result.

```ts
const { id, unwrap } = toast.promise(uploadFile(file), {
  loading: "Uploading...",
  success: (result) => `${result.name} uploaded`,
  error: (err) => ({ title: "Upload failed", description: err.message }),
});

const result = await unwrap(); // the original promise
```

If the user closes the toast while the promise is pending, it does not come back.

### Actions and undo

```ts
toast("File deleted", {
  description: "invoice-0042.pdf was moved to the trash.",
  duration: 6000,
  countdown: true, // a bar that runs down with the timer
  action: { label: "Undo", onClick: () => restoreFile() },
  cancel: { label: "Keep", onClick: () => {} },
  onAutoClose: () => deleteForGood(), // the timer ran out: commit
});
```

Clicking a button closes the toast. Call `event.preventDefault()` in `onClick` to keep it open.

### Progress

```ts
const id = toast.progress("Uploading video", { progress: 0, description: "0 of 84 MB" });

toast.update(id, { progress: 45, description: "38 of 84 MB" });
toast.update(id, { type: "success", title: "Video uploaded", progress: undefined });
```

`progress: null` shows an indeterminate bar. Progress and loading toasts stay open until you update them.

### Custom content

```tsx
toast.custom((id) => (
  <div>
    <strong>New message</strong>
    <p>You received a new message.</p>
    <button onClick={() => toast.dismiss(id)}>Dismiss</button>
  </div>
));
```

Custom toasts keep timers, swipe, focus and announcements. Pass `unstyled: true` to drop the card styling.

### Update, dismiss, deduplicate

```ts
const id = toast.loading("Saving...");
toast.update(id, { type: "success", title: "Saved successfully" });
toast.dismiss(id);
toast.dismissAll();

// Same id: one toast, updated in place.
toast.error("Network unavailable", { id: "network-error" });
toast.error("Network unavailable", { id: "network-error", dedupe: "ignore" }); // or "allow"
```

### History

History is off by default so dismissed toasts are released from memory.

```ts
toast.enableHistory(50);
toast.getHistory(); // [{ toast, dismissedAt, reason }], newest first
toast.clearHistory();
```

## `<Toaster />`

| Prop                            | Default              |                                                                                                                       |
| ------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `position`                      | `"bottom-right"`     | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`. A toast's own `position` wins. |
| `theme`                         | `"light"`            | `"dark"` or `"system"`                                                                                                |
| `duration`                      | `4000`               | ms                                                                                                                    |
| `visibleToasts`                 | `3`                  | Per position. The rest queue, with their timers held.                                                                 |
| `closeButton`                   | `false`              |                                                                                                                       |
| `richColors`                    | `false`              | Tinted success, error, warning and info                                                                               |
| `expand`                        | `false`              | Keep the stack spread out                                                                                             |
| `pauseOnHover`                  | `true`               | Keyboard focus and hidden tabs always pause                                                                           |
| `swipeToDismiss`                | `true`               |                                                                                                                       |
| `gap`, `offset`, `mobileOffset` | `14`, `24`, `16`     |                                                                                                                       |
| `dir`                           | page                 | `"ltr"`, `"rtl"` or `"auto"`                                                                                          |
| `hotkey`                        | `["altKey", "KeyT"]` | Focuses the newest toast. `[]` turns it off.                                                                          |
| `id`                            |                      | Shows only toasts created with this `toasterId`                                                                       |
| `toastOptions`                  |                      | `className`, `classNames`, `style`, `unstyled`, `closeButton` for every toast                                         |
| `icons`                         |                      | Replace any built-in icon; `null` removes it                                                                          |

## Styling

Every visual value is a CSS variable on `.tl-toaster`, and every part has a class you can target or extend with `classNames`.

```css
.tl-toaster {
  --tl-width: 380px;
  --tl-radius: 16px;
  --tl-font: "Allo", system-ui, sans-serif; /* toasts use your app's font by default */
}
```

Toasts expose state as data attributes (`data-type`, `data-front`, `data-expanded`, `data-removed`) for your own selectors.

## Headless

Bring your own markup and keep the engine: queue, timers, pause, dedupe, promises.

```tsx
import { useToaster, ToastProvider, createToastStore } from "toastloom/headless";

function MyToaster() {
  const { stacks, dismiss, pause, resume } = useToaster({ visibleToasts: 3 });
  return stacks.map((stack) => (
    <ol key={stack.position} onMouseEnter={() => pause("hover")} onMouseLeave={() => resume("hover")}>
      {stack.items.map(({ toast, queued }) =>
        queued ? null : (
          <li key={toast.id}>
            {toast.title}
            <button onClick={() => dismiss(toast.id)}>Close</button>
          </li>
        ),
      )}
    </ol>
  ));
}
```

`useToastStore()` gives you the raw list. `createToastStore()` and `createToastApi(store)` build an isolated instance; pass it to `<ToastProvider store>` or `<Toaster store>`.

## Accessibility

- Messages are read from two live regions that exist before any toast: polite for most, assertive for `important: true`.
- Progress ticks are not re-announced; title and type changes are.
- `Alt+T` focuses the newest toast, `Esc` closes it, and focus returns where it was. No focus traps.
- Hover, focus and hidden tabs pause timers.
- Reduced motion: toasts fade in place.
- Status never relies on color alone: every type has its own icon.

## Next.js

Works in the App Router: the package is marked `"use client"`, and nothing touches `window` at import. Put `<Toaster />` in `app/layout.tsx`.

## Development

```bash
pnpm install
pnpm dev       # playground at http://localhost:5199
pnpm test
pnpm build && pnpm size
```

## Roadmap

Toast grouping, transition presets, a docs site, Playwright browser tests, cross-tab sync and a notification center. See the issues for what is next.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. Icon credits in [NOTICE.md](NOTICE.md).
