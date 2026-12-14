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
- Keep commits **small and focused**: one concern per commit (one component, one token change, the docs of a feature) with its tests and stories, about 400 changed lines at most – the lockfile and generated files do not count. Every commit is green on its own. A pull request may consist of many such commits.

## Pull requests

- Target `develop` (releases and hotfixes target `main`).
- Fill in the PR template checklist: tests, Pane conformance, docs, diagrams, changelog, breaking change, pinned versions.
- CI must be green.

## Tests (TDD)

- New behaviour is written **test-first** (red → green → refactor): inputs and outputs, two-way binding and forms, keyboard, ARIA, focus, disabled and loading states, German and English texts and formats.
- Every commit is green: run `pnpm lint`, `pnpm test` and `pnpm build` before committing.
- Appearance is checked with Storybook stories, screenshot tests and axe – they serve acceptance, not as drivers.

## Documentation

Docs are updated **in the same pull request** as the code ([docs/README.md](docs/README.md)):

- user docs after Diátaxis: `docs/tutorials/`, `docs/how-to/`, `docs/reference/`, `docs/explanation/`;
- architecture after arc42 in `docs/architecture/`;
- every non-obvious decision as an ADR in `docs/adr/` ([template](docs/adr/template.md));
- `CHANGELOG.md` → `Unreleased`;
- a migration guide `docs/migration/vX.md` for every new major version.

## Diagrams

Diagrams are D2 files in `docs/diagrams/` that import `_style.d2`. Run `pnpm docs:diagrams` and commit the SVG next to the source; CI fails if they differ. Details: [docs/development.md](docs/development.md#diagrams).

## Releases

Releases follow Git Flow and Semantic Versioning ([policy](docs/policies/versioning-and-deprecation.md)):

1. branch `release/x.y.z` from `develop`;
2. bump the version and move the `Unreleased` changelog entries into the release section;
3. pull request into `main`;
4. tag `vX.Y.Z` on `main` and publish the GitHub release; the release workflow builds the package and, after the owner's approval, publishes it to npm ([how-to](docs/how-to/publish-a-release.md));
5. back-merge `main` into `develop` through a pull request.

Hotfixes work the same way from `main` with `hotfix/x.y.z`.
