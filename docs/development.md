# Development

How to set up and work on the `pane` repository. For the rules of collaboration see [CONTRIBUTING.md](../CONTRIBUTING.md); for the agent working agreement see [CLAUDE.md](../CLAUDE.md).

## Requirements

| Tool | Version | Source of truth |
|---|---|---|
| Node.js | 26.13.1 (LTS) | `.nvmrc`, `engines.node` in `package.json` |
| pnpm | exact version | `packageManager` in `package.json` |
| Git | current release | – |
| GitHub CLI (`gh`) | current release | – |
| Docker | current release | needed for visual tests only |
| D2 | pinned, downloaded automatically | `tools/d2.lock.json` |

### Windows (PowerShell, nvm-windows)

```powershell
nvm install 26.13.1
nvm use 26.13.1
npm install -g pnpm@<version from packageManager>
```

- With nvm-windows, global npm packages belong to one Node version: after switching Node, install pnpm again.
- Corepack is not used (it is no longer bundled from Node 25 on).
- The repository uses LF line endings everywhere (`.gitattributes`); your global `core.autocrlf` setting does not matter for this repository.
- In Windows PowerShell 5.1, pass multi-line commit messages with `git commit -F <file>`.

### Linux / macOS

Use any Node version manager that reads `.nvmrc`, then install pnpm with npm as above.

## Everyday commands

| Command | Purpose |
|---|---|
| `pnpm install --frozen-lockfile` | install exactly the locked dependencies |
| `pnpm lint` / `pnpm format` | check (ESLint + Prettier) / fix formatting |
| `pnpm test` | all unit tests: `test:lib` (library, Vitest through `ng test`) and `test:tools` (Node scripts in `tools/`) |
| `pnpm build` | build the library into `dist/pane` |
| `pnpm check:pinning` | verify that every version is pinned (`tools/check-pinning.mjs`) |
| `pnpm lint:commits` | check the commits of the current branch against `origin/develop` with commitlint |

| `pnpm docs:diagrams` | render every `docs/diagrams/**/*.d2` to SVG with D2 and TALA |
| `pnpm docs:diagrams:check` | re-render into a temporary folder and fail if a committed SVG differs |

Further commands (tokens, Storybook, visual tests) are documented here as they are added.

## Workspace layout

| Path | Content |
|---|---|
| `angular.json` | one library project `pane` (prefix `pn`), built by `@angular/build:library`, tested by `@angular/build:unit-test` |
| `projects/pane/` | the package `@manni2805/pane`; `src/public-api.ts` lists every export |
| `tools/` | cross-platform Node scripts and their tests (`*.spec.mjs`, run by `vitest.tools.config.mjs`) |
| `tsconfig.json` | strict compiler settings for the whole workspace (`strict`, `noUncheckedIndexedAccess`, `strictTemplates`) |

## Dependencies and pinning

- Add dependencies **without** a range on the command line: `pnpm add -D <name>`. pnpm then saves the exact version (`saveExact`). With `pnpm add -D <name>@^1` it would keep the range.
- `minimumReleaseAge` in `pnpm-workspace.yaml` makes pnpm ignore versions younger than 7 days.
- Install scripts of dependencies are disabled (`allowBuilds`); allow one only with a reason.
- Run `pnpm check:pinning` before committing dependency changes.

## Git hooks

`pnpm install` installs the hooks of [lefthook](https://lefthook.dev) (`lefthook.yml`):

- `commit-msg`: commitlint – Conventional Commits with a body of at least 20 characters.
- `pre-commit`: Prettier and ESLint on the staged files.

Never skip the hooks (`--no-verify`); fix the finding instead.

## Continuous integration

`.github/workflows/ci.yml` runs on pull requests into `develop` and `main`, on pushes to `develop` and `main` and on demand:

| Job | What it checks |
|---|---|
| Install (frozen lockfile) | `pnpm install --frozen-lockfile` with Node from `.nvmrc` and pnpm from `packageManager` |
| Pinning check | `node tools/check-pinning.mjs` |
| Diagrams up to date | `pnpm docs:diagrams:check` |
| Commit messages | commitlint over the commits of the pull request |
| Lint | `pnpm lint` |
| Test | `pnpm test` |
| Build | `pnpm build` |

- The workflow token is read-only (`permissions: contents: read`).
- The shared setup steps live in `.github/actions/setup`.
- Actions are pinned by commit SHA with the release in a comment. To update one, wait for the Dependabot PR – or, if needed by hand, look up the commit of the release tag and update SHA and comment together.
- Dependabot (`.github/dependabot.yml`) opens weekly PRs for npm packages and actions into `develop`, after a cooldown of 7 days.

## Diagrams

- Diagrams are D2 files in `docs/diagrams/`; each imports the shared style with `...@_style` (`_style.d2`: theme, Pane colours, classes `block`, `focus`, `external`, `actor`, `file`, `group`, `flow`, `later`). Do not style single diagrams.
- `pnpm docs:diagrams` renders them with **D2 0.10.1** and the TALA layout engine, a fixed seed and the Geist fonts. Commit the SVG together with the `.d2` file.
- D2 is not installed globally: `tools/d2.mjs` downloads the release asset for your platform into `.tools/` and verifies its SHA-256 from `tools/d2.lock.json` before extracting. `node tools/d2.mjs <args>` runs the pinned binary directly.
- Updating D2: change the version and **all** checksums in `tools/d2.lock.json` (from the release's `SHA256SUMS`), re-render, commit everything in one pull request ([ADR-0007](adr/0007-d2-with-tala-pinned-binary.md)).
- Avoid D2 keywords as names (`steps`, `layers`, `scenarios`) and HTML-like text such as `<html>` in labels or tooltips.

## Scripts must be cross-platform

Development happens on Windows and CI runs on Linux. Scripts in `package.json` call Node scripts in `tools/` – no bash-only syntax (`rm -rf`, `&&` chains with POSIX tools, `$VAR`).

## Working with Claude Code

The repository ships shared Claude Code configuration in `.claude/`:

| Path | Content |
|---|---|
| `CLAUDE.md` | project context, rules 1–11, Definition of Done |
| `.claude/settings.json` | permission rules: allowed read and check commands; commit, push, merge, tag, PR and release commands ask first; destructive commands are denied |
| `.claude/hooks/format.mjs` | formats every file Claude edits with Prettier |
| `.claude/skills/` | `new-component-tdd`, `prepare-commit`, `feature-pr`, `release-start`, `release-finish`, `hotfix`, `pane-conformance`, `check-pinning` |
| `.claude/agents/pr-reviewer.md` | read-only reviewer run before every PR |

Personal settings go into `.claude/settings.local.json`, which is ignored by Git.
