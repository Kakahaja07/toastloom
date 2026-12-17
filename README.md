<div align="center">

<img src="https://raw.githubusercontent.com/Kakahaja07/toastloom/main/apps/playground/public/favicon.svg" width="48" height="48" alt="" />

# Toastloom

**Toasts your users can act on.**

Accessible toast notifications for React. Promise, undo, progress, queue and headless APIs,<br />
6.6 KB gzipped with zero runtime dependencies.

[![npm version](https://img.shields.io/npm/v/toastloom.svg)](https://www.npmjs.com/package/toastloom)
[![npm downloads](https://img.shields.io/npm/dm/toastloom.svg)](https://www.npmjs.com/package/toastloom)
[![bundle size](https://img.shields.io/bundlephobia/minzip/toastloom)](https://bundlephobia.com/package/toastloom)
[![CI](https://github.com/Kakahaja07/toastloom/actions/workflows/ci.yml/badge.svg)](https://github.com/Kakahaja07/toastloom/actions/workflows/ci.yml)
[![license](https://img.shields.io/github/license/Kakahaja07/toastloom?color=blue)](https://github.com/Kakahaja07/toastloom/blob/main/LICENSE)
![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)
![TypeScript](https://img.shields.io/badge/types-TypeScript-3178c6)

[**Live demo**](https://kakahaja07.github.io/toastloom/) ·
[npm](https://www.npmjs.com/package/toastloom) ·
[Quick start](#quick-start) ·
[API](#api) ·
[Report a bug](https://github.com/Kakahaja07/toastloom/issues/new/choose)

<a href="https://kakahaja07.github.io/toastloom/">
  <img src="https://raw.githubusercontent.com/Kakahaja07/toastloom/main/.github/assets/preview.png" alt="The Toastloom landing page: a file manager demo where a deleted file is restored from an undo toast" width="840" />
</a>

</div>

## Why Toastloom

Most apps need more from a toast than "Saved!". A file upload needs progress, a delete needs undo, a request needs loading, success and error in one place. Toastloom handles those in one call, and takes care of the details people notice when they are missing:

- **One call from anywhere.** `toast.success("Saved")` works in event handlers, data hooks and plain modules. No hooks, no context.
- **Built for real flows.** Promise, undo, progress and countdown toasts are part of the core, not recipes.
- **Never floods the screen.** Toasts stack, queue past a limit, jump the queue with `priority: "high"`, and update in place when they share an id.
- **Feels right.** Timers pause on hover, keyboard focus and hidden tabs. A quick flick dismisses. Enter and exit use transitions, so rapid toasts never jump.
- **Accessible by default.** Live regions that exist before the first toast, `Alt+T` to jump to the newest toast, `Esc` to close it, no focus traps, reduced motion respected.
- **Yours to style.** Light, dark and system themes, rich colors, and every size, color and timing is a CSS variable. Or go headless and keep only the engine.
- **Small and safe to add.** About 6.6 KB of JS and 4 KB of CSS gzipped, zero runtime dependencies, tree-shakeable ESM and CJS. CI fails the build past 10 KB.

## Contents

- [Install](#install)
- [Quick start](#quick-start)
- [Examples](#examples)
- [API](#api)
- [Styling](#styling)
- [Headless](#headless)
- [Accessibility](#accessibility)
- [Next.js and SSR](#nextjs-and-ssr)
- [Support](#support)
- [Contributing](#contributing)

## Install

```bash
npm install toastloom
```

<details>
<summary>pnpm, yarn or bun</summary>

```bash
pnpm add toastloom
yarn add toastloom
bun add toastloom
```

</details>

React 18.2 or later (including 19) is the only peer dependency.

## Quick start

Add `<Toaster />` once, near the root of your app, and import the styles:

```tsx
import { Toaster, toast } from "toastloom";
import "toastloom/styles.css";

export default function App() {
  return (
    <>
      <Toaster position="bottom-right" />
      <button onClick={() => toast.success("Saved", { description: "Your changes are live." })}>Save</button>
    </>
  );
}
```

That is the whole setup. Call `toast()` from anywhere after that.

## Examples

Every example below runs in the [live playground](https://kakahaja07.github.io/toastloom/#playground), where you can change the Toaster settings and copy the code.

### Types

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

### Promise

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

### Undo

Run the destructive part only when the timer runs out, so "Undo" never has to reverse anything.

```ts
toast("File deleted", {
  description: "invoice-0042.pdf was moved to the trash.",
  duration: 6000,
  countdown: true, // a bar that runs down with the timer
  action: { label: "Undo", onClick: () => restoreFile() },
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
  <div className="message">
    <strong>Maya Chen</strong>
    <p>Can you review the launch deck before 3pm?</p>
    <button onClick={() => toast.dismiss(id)}>Reply later</button>
  </div>
));
```

Custom toasts keep timers, swipe, focus and announcements. Pass `unstyled: true` to drop the card styling.

### Update, dismiss and deduplicate

```ts
const id = toast.loading("Saving...");
toast.update(id, { type: "success", title: "Saved" });
toast.dismiss(id);
toast.dismissAll();

// Same id: one toast, updated in place instead of a pile of copies.
toast.error("Network unavailable", { id: "network-error" });
toast.error("Network unavailable", { id: "network-error", dedupe: "ignore" }); // or "allow"
```

### Priority and queue

```ts
toast.error("Payment failed", { priority: "high" }); // shown ahead of queued toasts
```

Each position shows `visibleToasts` toasts (3 by default). The rest wait in a queue with their timers held, so nothing expires before anyone saw it.

### Multiple toasters

```tsx
<Toaster />
<Toaster id="editor" position="top-center" />

toast("Draft saved", { toasterId: "editor" }); // only the editor toaster shows it
```

### History

History is off by default so dismissed toasts are released from memory.

```ts
toast.enableHistory(50);
toast.getHistory(); // [{ toast, dismissedAt, reason }], newest first
toast.clearHistory();
```

In a component, `useToastHistory()` from `toastloom/headless` gives you the same list and re-renders when it changes.

## API

### `toast()`

| Method                                                                             | Returns                                                |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `toast(message, options?)`                                                         | id                                                     |
| `toast.success` / `error` / `warning` / `info` / `loading`                         | id                                                     |
| `toast.progress(message, options?)`                                                | id. A progress bar; `progress: null` is indeterminate. |
| `toast.promise(promise \| () => promise, { loading, success?, error?, finally? })` | `{ id, unwrap }`                                       |
| `toast.custom((id) => ReactNode, options?)`                                        | id                                                     |
| `toast.update(id, patch)`                                                          | `true` if the toast exists                             |
| `toast.dismiss(id?)`                                                               | Without an id, dismisses every toast                   |
| `toast.dismissAll()`                                                               |                                                        |
| `toast.enableHistory(limit?)`, `getHistory()`, `clearHistory()`                    |                                                        |

<details>
<summary><strong>Toast options</strong></summary>

| Option                             | Type                               | Notes                                                                              |
| ---------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------- |
| `id`                               | `string \| number`                 | Reuse an id to update a toast in place                                             |
| `dedupe`                           | `"replace" \| "ignore" \| "allow"` | What a repeated id does. Default `"replace"`.                                      |
| `description`                      | `ReactNode`                        | Second line                                                                        |
| `icon`                             | `ReactNode`                        | Replaces the type icon                                                             |
| `duration`                         | `number`                           | ms. `Infinity` keeps it open. Falls back to the Toaster's.                         |
| `action`, `cancel`                 | `{ label, onClick }`               | Buttons. `event.preventDefault()` keeps the toast open.                            |
| `closeButton`                      | `boolean`                          |                                                                                    |
| `dismissible`                      | `boolean`                          | `false` hides close and blocks swipe and `Esc`                                     |
| `important`                        | `boolean`                          | Announced with `aria-live="assertive"`                                             |
| `priority`                         | `"normal" \| "high"`               | High jumps the queue                                                               |
| `position`                         | `ToastPosition`                    | Overrides the Toaster                                                              |
| `toasterId`                        | `string`                           | Route to `<Toaster id>`                                                            |
| `progress`                         | `number \| null`                   | 0 to 100, or `null` for indeterminate                                              |
| `countdown`                        | `boolean`                          | A bar that runs down with the timer                                                |
| `richColors`                       | `boolean`                          | Tinted background for this toast                                                   |
| `unstyled`                         | `boolean`                          | Drop the default card styling                                                      |
| `className`, `classNames`, `style` |                                    | Style the toast or any part of it                                                  |
| `onDismiss`                        | `(toast, reason) => void`          | Any dismissal. `reason` is `timeout`, `user`, `swipe`, `action` or `programmatic`. |
| `onAutoClose`                      | `(toast) => void`                  | Only when the timer closed it. Commit undoable work here.                          |

</details>

<details>
<summary><strong><code>&lt;Toaster /&gt;</code> props</strong></summary>

| Prop                     | Default              | Notes                                                                                 |
| ------------------------ | -------------------- | ------------------------------------------------------------------------------------- |
| `position`               | `"bottom-right"`     | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right` |
| `theme`                  | `"light"`            | `"dark"` or `"system"`                                                                |
| `duration`               | `4000`               | ms                                                                                    |
| `visibleToasts`          | `3`                  | Per position. The rest queue with their timers held.                                  |
| `closeButton`            | `false`              |                                                                                       |
| `richColors`             | `false`              | Tinted success, error, warning and info                                               |
| `expand`                 | `false`              | Keep the stack spread out                                                             |
| `pauseOnHover`           | `true`               | Keyboard focus and hidden tabs always pause                                           |
| `swipeToDismiss`         | `true`               |                                                                                       |
| `gap`                    | `14`                 | px between spread-out toasts                                                          |
| `offset`, `mobileOffset` | `24`, `16`           | Distance from the viewport edge; mobile is below 600px wide                           |
| `dir`                    | page                 | `"ltr"`, `"rtl"` or `"auto"`                                                          |
| `hotkey`                 | `["altKey", "KeyT"]` | Focuses the newest toast. `[]` turns it off.                                          |
| `id`                     |                      | Shows only toasts created with this `toasterId`                                       |
| `store`                  | global               | A store from `createToastStore()`                                                     |
| `toastOptions`           |                      | `className`, `classNames`, `style`, `unstyled`, `closeButton` for every toast         |
| `icons`                  |                      | Replace any built-in icon; `null` removes it                                          |
| `containerAriaLabel`     | `"Notifications"`    |                                                                                       |

</details>

## Styling

Every visual value is a CSS variable on `.tl-toaster`, and every part has a class you can target or extend with `classNames`.

```css
.tl-toaster {
  --tl-width: 380px;
  --tl-radius: 16px;
  --tl-font: "Inter", system-ui, sans-serif; /* toasts use your app's font by default */
}
```

<details>
<summary><strong>All CSS variables</strong></summary>

| Group    | Variables                                                                                                                                   |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Size     | `--tl-width`, `--tl-min-width`, `--tl-max-width`, `--tl-radius`, `--tl-button-radius`, `--tl-padding-x`, `--tl-padding-y`, `--tl-icon-size` |
| Type     | `--tl-font`, `--tl-title-size`, `--tl-description-size`                                                                                     |
| Motion   | `--tl-enter-duration`, `--tl-exit-duration`, `--tl-ease`, `--tl-ease-out`                                                                   |
| Surface  | `--tl-bg`, `--tl-text`, `--tl-muted`, `--tl-border`, `--tl-shadow`, `--tl-focus`                                                            |
| Buttons  | `--tl-button-bg`, `--tl-button-text`, `--tl-cancel-bg`, `--tl-cancel-text`, `--tl-close-hover`                                              |
| Progress | `--tl-track`, `--tl-fill`                                                                                                                   |
| Status   | `--tl-{success,error,warning,info}`, plus `-bg`, `-border` and `-text` for rich colors                                                      |

</details>

Toasts expose their state as data attributes (`data-type`, `data-front`, `data-expanded`, `data-removed`) for your own selectors.

## Headless

Bring your own markup and keep the engine: queue, timers, pause, dedupe and promises.

```tsx
import { useToaster } from "toastloom/headless";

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

`useToastStore()` gives you the raw list. `createToastStore()` and `createToastApi(store)` build an isolated instance, for tests or micro-frontends; pass it to `<ToastProvider store>` or `<Toaster store>`.

## Accessibility

- Messages are read from two live regions that exist before any toast: polite for most, assertive for `important: true`.
- Progress ticks are not re-announced; title and type changes are.
- `Alt+T` focuses the newest toast, `Esc` closes it, and focus returns to where it was. No focus traps.
- Hover, focus and hidden tabs pause timers, so nobody loses a message while reading it.
- With reduced motion, toasts fade in place instead of sliding.
- Status never relies on color alone: every type has its own icon.

Found something that doesn't work with your screen reader? Please [open an accessibility issue](https://github.com/Kakahaja07/toastloom/issues/new?template=accessibility.yml).

## Next.js and SSR

Works in the App Router. The package is marked `"use client"` and nothing touches `window` at import time.

```tsx
// app/layout.tsx
import { Toaster } from "toastloom";
import "toastloom/styles.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster theme="system" />
      </body>
    </html>
  );
}
```

Call `toast()` from any client component. Toasts can't be sent from Server Components or Server Actions directly; return a result and toast it on the client.

## Support

|                |                                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| React          | 18.2 and later, including 19                                                                             |
| Browsers       | Current Chrome, Edge, Firefox and Safari (ES2020)                                                        |
| Frameworks     | Any React setup: Vite, Next.js App Router, plain client rendering. Server rendering is covered by tests. |
| Module formats | ESM and CommonJS, with TypeScript types for both                                                         |

## Contributing

Issues and pull requests are welcome. Start with [CONTRIBUTING.md](https://github.com/Kakahaja07/toastloom/blob/main/CONTRIBUTING.md); it covers setup, the project layout and how releases work. Issues labelled [`good first issue`](https://github.com/Kakahaja07/toastloom/labels/good%20first%20issue) are a good place to begin.

```bash
git clone https://github.com/Kakahaja07/toastloom.git
cd toastloom
pnpm install
pnpm dev   # the playground at http://localhost:5199, running the library source
```

**Roadmap:** toast grouping, transition presets, a full docs site, Playwright browser tests, cross-tab sync and a notification center. Upvote the issue you want most.

Please follow the [Code of Conduct](https://github.com/Kakahaja07/toastloom/blob/main/CODE_OF_CONDUCT.md). Report security problems privately as described in [SECURITY.md](https://github.com/Kakahaja07/toastloom/blob/main/SECURITY.md).

## Credits

Toastloom's API and feel owe a lot to [Sonner](https://github.com/emilkowalski/sonner) by Emil Kowalski. If you know Sonner, most `toast()` calls and `<Toaster>` props will look familiar. Icon credits are in [NOTICE.md](https://github.com/Kakahaja07/toastloom/blob/main/NOTICE.md).

## License

[MIT](https://github.com/Kakahaja07/toastloom/blob/main/LICENSE). Built by [Prashant Sharma](https://hiprashant.com).
