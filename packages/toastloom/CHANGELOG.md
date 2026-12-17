# toastloom

## 0.1.1

- Clearer package description, more search keywords and author metadata on npm.

## 0.1.0

First release.

- `toast()` with success, error, warning, info, loading and progress types, callable from anywhere without hooks or context.
- `toast.promise()` that moves one toast from loading to success or error and returns `{ id, unwrap }`.
- Action and cancel buttons, `countdown` bars and `onAutoClose` for undoable actions.
- `toast.custom()` for your own markup inside the toast shell.
- Update in place by id, with `dedupe` set to `"replace"`, `"ignore"` or `"allow"`.
- A queue per position with `visibleToasts`, and `priority: "high"` to jump it.
- Six positions, multiple toasters routed by `toasterId`, light, dark and system themes and rich colors.
- Pause on hover, keyboard focus and hidden tabs; swipe to dismiss.
- Live-region announcements, `Alt+T` to focus the newest toast, `Esc` to close it, and reduced-motion support.
- Every size, color and timing as a CSS variable.
- Optional dismissal history.
- A headless entry point (`toastloom/headless`) with `useToaster`, `useToastStore`, `useToastHistory` and isolated stores.
- React 18.2+ and 19, server rendering, `"use client"` for the Next.js App Router, ESM and CJS with types.
