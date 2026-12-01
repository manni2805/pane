# Contributing to Pane

Thank you for helping with Pane, the design system of a collection of self-hostable everyday apps. This guide explains how work flows in this repository. The detailed setup is in [docs/development.md](docs/development.md).

Everything in this repository is written in **English** – code, comments, commit messages, branch names, PRs, issues and docs. The only exception is German product text such as the built-in `de` texts.

## Setup

1. Install the Node.js version from [`.nvmrc`](.nvmrc) (with nvm-windows: `nvm install <version>` and `nvm use <version>`).
2. Install pnpm globally with npm in the exact version from `packageManager` in `package.json`: `npm install -g pnpm@<version>`. Corepack is not used.
3. `pnpm install --frozen-lockfile`

Details, the Windows notes and every command: [docs/development.md](docs/development.md).

## Git Flow

| Branch                 | Purpose                                                                |
| ---------------------- | ---------------------------------------------------------------------- |
| `main`                 | releases only; every release is tagged `vX.Y.Z`                        |
| `develop`              | integration; default branch                                            |
| `feature/<short-name>` | new work, branched from `develop`, e.g. `feature/button-loading-state` |
| `release/x.y.z`        | release preparation, from `develop`                                    |
| `hotfix/x.y.z`         | urgent fixes, from `main`                                              |

- Never commit directly to `main` or `develop`.
- Every change reaches `develop` and `main` through a pull request merged with a **merge commit**. Squash and rebase merges are not allowed, and nobody force-pushes shared branches.

## Commits

We use [Conventional Commits](https://www.conventionalcommits.org/). Every commit needs a **body** that explains why and what:

```
feat(button): add loading state

Buttons that start a request need to show progress and block a second
click. The spec (docs/reference/components/Button.md) defines a
loading state with a spinner and aria-busy.

Adds the `loading` input, renders PnSpinner and disables the button
while loading.
```

- `scope` is the component (kebab case) or the area (`tokens`, `styles`, `icons`, `i18n`, `storybook`, `ci`, `deps`, `docs`, `tools`).
- Breaking changes get `!` after the scope and a `BREAKING CHANGE:` footer. For a design system, renamed or removed tokens, CSS classes, inputs, outputs or slots and changed default values are breaking.
- commitlint checks every message in a Git hook and in CI.

## Pull requests

- Target `develop` (releases and hotfixes target `main`).
- Fill in the PR template checklist: tests, Pane conformance, docs, diagrams, changelog, breaking change, pinned versions.
- CI must be green.

More on tests, docs, diagrams and releases follows in this guide as the tooling lands.
