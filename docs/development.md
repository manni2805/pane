# Development

How to set up and work on the `pane` repository. For the rules of collaboration see [CONTRIBUTING.md](../CONTRIBUTING.md); for the agent working agreement see [CLAUDE.md](../CLAUDE.md).

## Requirements

| Tool | Version | Source of truth |
|---|---|---|
| Node.js | 26.14.0 (LTS) | `.nvmrc`, `engines.node` in `package.json` |
| pnpm | exact version | `packageManager` in `package.json` |
| Git | current release | – |
| GitHub CLI (`gh`) | current release | – |
| Docker | current release | needed for visual tests only |
| D2 | pinned, downloaded automatically | `tools/d2.lock.json` |

### Windows (PowerShell, nvm-windows)

```powershell
nvm install 26.14.0
nvm use 26.14.0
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
| `pnpm check:package` | after `pnpm build`: check that `dist/pane` has one module file per entry point and lists them all in `exports` (`tools/check-package.mjs`, [ADR-0014](adr/0014-secondary-entry-points.md)) |
| `pnpm release:verify vX.Y.Z` | check that tag, versions, changelog and package metadata are ready for a release (`tools/verify-release.mjs`) |
| `pnpm lint:commits` | check the commits of the current branch against `origin/develop` with commitlint |
| `pnpm tokens:build` | generate `projects/pane/styles/tokens.css` from `tokens.json` |
| `pnpm tokens:check` | fail if the committed `tokens.css` differs from the generated one |
| `pnpm docs:diagrams` | render every `docs/diagrams/**/*.d2` to SVG with D2 and TALA |
| `pnpm docs:diagrams:check` | re-render into a temporary folder and fail if a committed SVG differs |
| `pnpm storybook` | Storybook dev server on port 6006 |
| `pnpm build-storybook` | static Storybook in `storybook-static/` |
| `pnpm test:visual` | axe and screenshot tests against `storybook-static/` in the pinned Playwright container (Docker) |
| `pnpm test:visual:update` | the same, writing new reference screenshots |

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
- Force a fixed version of a transitive dependency with `overrides` in `pnpm-workspace.yaml`: exact version, limited to the affected parent or version, with the advisory as a comment. pnpm 12 ignores `pnpm.overrides` in `package.json`; the pinning check reports it.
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
| Tokens up to date | `pnpm tokens:check` |
| Diagrams up to date | `pnpm docs:diagrams:check` |
| Commit messages | commitlint over the commits of the pull request |
| Lint | `pnpm lint` |
| Test | `pnpm test` |
| Build | `pnpm build` |
| Storybook build | `pnpm build-storybook`; the static Storybook is kept as artifact `storybook-static` for 7 days |
| Visual and accessibility tests | Playwright in the pinned Playwright container against that artifact: axe and screenshots of every story; on failure the report and the actual screenshots are kept as artifact `visual-report` |

- The workflow token is read-only (`permissions: contents: read`).
- The shared setup steps live in `.github/actions/setup`.
- Actions are pinned by commit SHA with the release in a comment. To update one, wait for the Dependabot PR – or, if needed by hand, look up the commit of the release tag and update SHA and comment together.
- Dependabot (`.github/dependabot.yml`) opens weekly PRs for npm packages and actions into `develop`, after a cooldown of 7 days.

## Tokens

- `projects/pane/styles/tokens.json` is the only source of the tokens. Never edit `tokens.css` by hand: change `tokens.json`, run `pnpm tokens:build` and commit both files.
- `tools/tokens/generate.mjs` writes the same layout as the specification: font faces, theme-independent tokens in `:root`, one block per theme (light is also the default) and the `.t-*` type classes scaled by `--pn-text-scale`. The header names `PANE_SPEC_VERSION`.
- A golden test asserts that the generator reproduces the committed `tokens.css` byte for byte; CI runs `pnpm tokens:check`.
- `projects/pane/styles/tokens.contrast.json` lists the contrast pairs of the brand book (text 4.5:1, borders, focus and data colours 3:1, `on-accent` and `accent-tint` per accent). `tools/tokens/contrast.spec.mjs` checks them in light and dark with the WCAG 2.2 formula. A new colour token that carries text or a boundary gets a pair there.

## Storybook and visual tests

- Storybook lives in `projects/pane/.storybook/` and is started through the Angular targets `storybook` and `build-storybook` in `angular.json` (`@storybook/angular`, webpack, zoneless, telemetry off – [ADR-0011](adr/0011-storybook-and-playwright-visual-tests.md)). It loads `tokens.css` and `components.css` unchanged.
- Stories sit next to the code (`src/lib/<component>/*.stories.ts`); the foundations (colours, typography, scales, icons) are in `src/foundations/`. Story files are not part of the library build.
- The toolbar sets attributes on `<html>`: theme (`data-theme`; System follows the OS), accent (`data-accent`), chart colours (`data-palette`), density (`data-density`), language (`lang`, which `PnI18n` follows) and reduced motion (`data-reduce-motion`). Viewports: 320, 390, 900 and 1440 px.
- The a11y addon shows the axe results of every story in its panel while developing; CI fails on violations through `e2e/storybook.spec.ts`. The suite opens the stories with the global `a11y.manual`, so the addon does not run axe at the same time as the suite.
- `e2e/storybook.spec.ts` checks every story of `storybook-static/index.json`: axe (WCAG 2.2 AA) in light and dark, and screenshots in light/dark × `de`/`en` × 390/1440 px with the petrol accent plus the blue, violet and berry accents in light/`de`/390 px. The reference images are in `e2e/__screenshots__/`; a comparison fails when more than 100 pixels differ (less than the 0.1 % of the Storybook plan at every size), with a colour threshold of 0.05 per pixel, so that faint changes such as a disabled state count. Tag a story with `skip-visual` to leave it out.
- Screenshots are only taken in the pinned image `mcr.microsoft.com/playwright` (Linux, same fonts as CI). Run `pnpm build-storybook`, then `pnpm test:visual` with Docker running. The container installs the locked dependencies into its own volumes (`pane-visual-node-modules`, `pane-visual-pnpm-store`), because the Windows `node_modules` do not work in Linux; the first run takes a few minutes. Without Docker, push the branch and take the actual screenshots from the `visual-report` artifact of the failing CI run.
- A changed reference image is a visible change: say in the pull request why it changed.
- `e2e/csp.spec.ts` opens every component story with the policy `style-src 'self'` (no `'unsafe-inline'`, no nonce) and fails on any violation caused by Pane. Storybook's own inline styles and the scaffolding CSS of the stories are told apart and allowed ([ADR-0013](adr/0013-no-runtime-component-styles.md)).

## Component CSS

- All CSS of the components is in `projects/pane/styles/components.css`. A rule that only the Angular port needs (a host that is a block, an empty slot that is hidden) goes into its last section, “Angular components: host elements and parts”, with `:where()` for host selectors.
- A component must not declare `styles`, `styleUrl` or `styleUrls`, set a static `style` on its host or have a static `style` attribute in its template; `tools/component-styles.spec.mjs` fails otherwise. Bindings such as `[style.display]` are fine.
- The unit tests load `components.css` into jsdom (`projects/pane/test-setup.ts`), so a spec can check a rule with `getComputedStyle`.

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
