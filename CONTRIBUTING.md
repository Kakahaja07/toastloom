# Contributing

Thanks for helping. Small, focused pull requests get reviewed fastest.

## Setup

```bash
pnpm install
pnpm dev        # playground at http://localhost:5199, running the library source
pnpm test       # unit and component tests
pnpm typecheck
pnpm lint       # Biome; `pnpm format` fixes formatting
pnpm build && pnpm size
```

## Where things live

| Path                                | What                                                                |
| ----------------------------------- | ------------------------------------------------------------------- |
| `packages/toastloom/src/core`       | Store, queue, scheduler, `toast()` API. No DOM, no React rendering. |
| `packages/toastloom/src/hooks`      | React bindings, including the headless `useToaster`                 |
| `packages/toastloom/src/components` | The default `<Toaster>`                                             |
| `packages/toastloom/src/styles`     | CSS, concatenated in the order of `index.css`                       |
| `apps/playground`                   | Vite playground                                                     |

## Pull requests

- Add or update tests for any behavior change.
- Update the README when the API or behavior changes.
- Run `pnpm changeset` when the published package changes.
- Keep the package free of runtime dependencies and under the size budget.

Good first issues are labelled `good first issue`.
