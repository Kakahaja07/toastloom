# Contributing to Toastloom

Thanks for taking the time to help. Bug reports, docs fixes, tests and features are all welcome. Small, focused pull requests get reviewed fastest.

## Before you start

- **Bugs:** search [existing issues](https://github.com/Kakahaja07/toastloom/issues) first, then open one with the bug template. A StackBlitz or CodeSandbox link makes it much faster to fix.
- **Features:** open a feature request before writing code, so we can agree on the API first. Toastloom stays small on purpose, and some ideas fit better as a recipe in the README than as a new option.
- **Security problems:** don't open a public issue. See [SECURITY.md](SECURITY.md).

## Setup

You need Node 22 and pnpm 10. Corepack can install the right pnpm for you:

```bash
corepack enable
git clone https://github.com/Kakahaja07/toastloom.git
cd toastloom
pnpm install
pnpm dev
```

`pnpm dev` starts the playground at http://localhost:5199. It runs the library straight from `packages/toastloom/src`, so your changes show up on save.

| Command          | What it does                                                 |
| ---------------- | ------------------------------------------------------------ |
| `pnpm dev`       | Playground and landing page, with hot reload                 |
| `pnpm test`      | Unit and component tests (Vitest and jsdom)                  |
| `pnpm typecheck` | TypeScript across the workspace                              |
| `pnpm lint`      | Biome lint and format check. `pnpm format` fixes formatting. |
| `pnpm build`     | Builds the package into `packages/toastloom/dist`            |
| `pnpm size`      | Checks the gzipped bundle against the 10 KB budget           |

CI runs all of these on every pull request, and also installs the packed tarball in a clean project.

## Project layout

| Path                                | What                                                                          |
| ----------------------------------- | ----------------------------------------------------------------------------- |
| `packages/toastloom/src/core`       | Store, queue, scheduler and the `toast()` API. No DOM and no React rendering. |
| `packages/toastloom/src/hooks`      | React bindings, including the headless `useToaster`                           |
| `packages/toastloom/src/components` | The default `<Toaster>`, toast item, icons and live-region announcer          |
| `packages/toastloom/src/styles`     | CSS, concatenated in the order of `index.css`                                 |
| `packages/toastloom/tests`          | Vitest tests, including server rendering                                      |
| `packages/toastloom/scripts`        | Build helpers: CSS bundling, export checks, size budget                       |
| `apps/playground`                   | The landing page and playground, deployed to GitHub Pages                     |
| `.changeset`                        | Pending changelog entries                                                     |

## What we care about

These are the rules a change is reviewed against:

1. **Zero runtime dependencies.** React is the only peer.
2. **Stay under the size budget.** If a feature costs a lot of bytes, consider making it a separate entry point.
3. **Accessibility doesn't regress.** Announcements, keyboard access and focus behavior are covered by tests; keep them passing and add to them.
4. **Good defaults over options.** A new prop needs a real use case that can't be solved with CSS variables, `classNames` or the headless API.
5. **No breaking changes outside a major release.** If an API has to change, deprecate first.

## Pull requests

1. Fork the repo and branch from `main`.
2. Make your change, with tests for any behavior change.
3. Update the README if the API or behavior changed.
4. If the published package changed, run `pnpm changeset`, pick patch, minor or major, and write one line for the changelog. Docs, tests and playground changes don't need one.
5. Run `pnpm lint && pnpm typecheck && pnpm test` before pushing.
6. Open the pull request and fill in the template. Link the issue it fixes.

Commit messages are free-form; write them so the history reads well, for example `Pause timers while the tab is hidden`.

Issues labelled [`good first issue`](https://github.com/Kakahaja07/toastloom/labels/good%20first%20issue) are small and well scoped, a good place to start.

## Releases

Releases are automated with [Changesets](https://github.com/changesets/changesets). When pull requests with changesets land on `main`, the Release workflow opens a "Version packages" pull request that bumps the version and updates [the changelog](packages/toastloom/CHANGELOG.md). Merging it publishes to npm with provenance.

The workflow only runs once a maintainer has set up npm publishing and set the repository variable `RELEASE_ENABLED` to `true` (Settings → Secrets and variables → Actions → Variables).

## Code of conduct

Everyone taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
