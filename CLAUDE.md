# CLAUDE.md – working agreement for the `pane` repository

This file is read by Claude Code at the start of every session. It is binding. The owner is `@manni2805`; Claude writes the code, the owner reviews and approves every step.

## Project

- **Pane** is the shared design system of a collection of self-hostable, open-source everyday apps. The first consumer is **FinTrack**.
- This repository is the **Angular library** `@manni2805/pane`: tokens, global styles, icons, i18n (`de` / `en`) and standalone components with the `pn` prefix.
- The **specification** is Pane 3.19.0: `docs/explanation/brand-book.md`, `docs/reference/components/*.md` (62 pages), `docs/reference/angular-components.md`, `docs/reference/storybook-plan.md`. The docs are the source of truth; code follows them.
- The package version (starting at `0.1.0`) is independent of the specification version (see `docs/adr/`).
- License: Apache-2.0. Exception: the Geist fonts (OFL-1.1, `LICENSES/`). Bank logos never go into this repository.

## Stack

| Area              | Choice                                                                                                      |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| Framework         | Angular 22 – standalone components, signals, `model()`, zoneless, `strictTemplates`                         |
| Language          | TypeScript 6.0 (Angular 22 requires `>=6.0 <6.1`), `strict`                                                 |
| Runtime           | Node.js 26 LTS – exact version in `.nvmrc` and `engines`                                                    |
| Package manager   | pnpm, installed globally via npm (no corepack); exact version in `packageManager`                           |
| Library build     | Angular library builder `@angular/build:library` (Angular 22 default; the ng-packagr builder is deprecated) |
| Unit tests        | Vitest via `@angular/build:unit-test` (jsdom)                                                               |
| Lint / format     | angular-eslint, typescript-eslint, Prettier                                                                 |
| Visual reference  | Storybook (`@storybook/angular`), a11y addon; Playwright for axe and screenshot tests in Docker             |
| Diagrams          | D2 with the TALA layout engine, pinned binary verified by checksum                                          |
| Git hooks         | lefthook + commitlint                                                                                       |
| Later in the apps | NestJS 12, TypeORM, PostgreSQL, PWA                                                                         |

Development happens on Windows (PowerShell, nvm4w) and in CI on Linux. **Every script must run on both**: write tooling as Node scripts (`tools/*.mjs`), never as bash-only commands in `package.json`.

## Commands

| Command                                           | Purpose                                                      |
| ------------------------------------------------- | ------------------------------------------------------------ |
| `pnpm install --frozen-lockfile`                  | install exactly what the lockfile says                       |
| `pnpm lint`                                       | ESLint and Prettier check                                    |
| `pnpm format`                                     | Prettier write                                               |
| `pnpm test`                                       | unit tests (library and tooling)                             |
| `pnpm build`                                      | build the library into `dist/pane`                           |
| `pnpm check:pinning`                              | fail on version ranges or unpinned actions/images/tools      |
| `pnpm check:package`                              | after a build: one module file per entry point, all exported |
| `pnpm release:verify vX.Y.Z`                      | check tag, versions, changelog and package metadata          |
| `pnpm tokens:build` / `pnpm tokens:check`         | generate `tokens.css` from `tokens.json` / fail on drift     |
| `pnpm storybook` / `pnpm build-storybook`         | Storybook dev server / static build                          |
| `pnpm test:visual` / `pnpm test:visual:update`    | axe + screenshot tests in the pinned Playwright Docker image |
| `pnpm docs:diagrams` / `pnpm docs:diagrams:check` | render all `.d2` files to SVG / fail if an SVG is stale      |

Some commands are introduced step by step during the initial setup; if a script does not exist yet, say so instead of improvising.

## Architecture

```
projects/pane/            the library
  src/lib/<component>/    one folder and entry point per component (@manni2805/pane/<component>):
                          index.ts, *.component.ts, *.spec.ts, *.stories.ts
  src/lib/core/           entry point @manni2805/pane/core: version, icons, i18n, shared types
  src/lib/i18n/           PnI18n service and built-in texts (PN_TEXTS_DE / EN), part of core
  src/icons/              icon paths and the IconName type, part of core
  src/public-api.ts       primary entry @manni2805/pane: re-exports every public entry point
  styles/                 tokens.json (source), tokens.css (generated), components.css
  fonts/                  Geist variable fonts (OFL)
assets/icons, assets/brand  SVG files for design tools and native projects
tools/                    cross-platform Node scripts (pinning check, token generator, D2)
docs/                     Diátaxis docs, arc42 architecture, ADRs, policies, diagrams
.claude/                  shared Claude Code settings, hooks, skills and agents
```

Building blocks: **Tokens → Styles → Components**, with **i18n** and **Icons** as cross-cutting services. Components render the same markup and `pn-` classes as the reference implementation and rely on `components.css` unchanged.

## Rules

### 1. Git Flow

- `main`: releases only, every release tagged. `develop`: integration and default branch.
- Work branches: `feature/*`, `release/x.y.z`, `hotfix/x.y.z`.
- Never commit directly to `main` or `develop` (the only exception was the bootstrap commit).
- Every integration is a GitHub PR merged with a **merge commit** (`--no-ff`). Local merges also only with `--no-ff`.
- Forbidden: squash merges, rebase merges, force-push to shared branches.

### 2. Conventional Commits

- Format `type(scope): subject`; `scope` is the component or area (e.g. `button`, `tokens`, `ci`, `docs`).
- Every commit has a **body** explaining why and what.
- **Small, focused commits** (owner decision 2026-12-10): one concern per commit – e.g. one component, one token change, the docs of a feature – with its tests and stories. Aim for at most about **400 changed lines**, not counting the lockfile and generated files (built tokens, visual baselines, rendered SVGs); a larger commit says in its body why it cannot be split. Each commit is green on its own. A pull request may contain many commits; its size is not limited.
- A work branch that has not been pushed may be re-split locally (`git reset --soft develop`, then commit piece by piece); once pushed, history is never rewritten (rule 1).
- Breaking changes: `!` after the type/scope and a `BREAKING CHANGE:` footer.
- Commits written by Claude end with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` (after any `BREAKING CHANGE:` footer). The author stays the owner's noreply address (rule 8). Commits made before 2026-12-01 partly lack the trailer; history is not rewritten for it.
- Enforced by commitlint (body required) in the `commit-msg` hook and in CI.
- On Windows PowerShell 5.1, pass messages with `git commit -F <file>` (write the message to a file in the scratchpad); inline multi-line messages get split into separate arguments.

### 3. Approval by the owner

- Before **every commit** show the owner: (a) the full commit message, (b) the changed files with `git diff --cached --stat`, (c) a short explanation. Then wait for their OK.
- The same applies to **push, creating a PR, merge, tag and release**, and to any `gh` command that changes repository settings.
- `.claude/settings.json` enforces this technically with `ask` rules. Never bypass them (no `git -C … commit`, no wrappers, no aliases).
- This rule holds until the owner explicitly relaxes it. Approved exceptions are listed here:
  - **Commits on work branches** (`feature/*`, `release/*`, `hotfix/*`) may be made without prior approval (granted 2026-11-30). Commits still follow rules 2 and 6 and are listed in the report to the owner.
  - **Pushing work branches and opening their pull requests** may be done without prior approval (granted 2026-12-01). Merges, tags, releases and repository settings still need their approval.

### 4. Pinned versions everywhere

- `package.json`: exact versions only – no `^`, `~` or ranges. `.npmrc` has `save-exact=true` and `engine-strict=true`.
- The lockfile is committed; CI installs with `--frozen-lockfile`.
- `packageManager` pins pnpm; `.nvmrc` and `engines` pin Node; CI reads the Node version from `.nvmrc`.
- GitHub Actions are pinned by commit SHA with the version as a comment: `uses: actions/checkout@<sha> # v5.0.0`.
- Container images are pinned by digest. Tools such as D2 are pinned and verified by checksum.
- Updates only via Dependabot PRs that the owner approves. `pnpm check:pinning` fails in CI if a range appears.

### 5. Semantic Versioning

- The version lives in `package.json`. `CHANGELOG.md` follows Keep a Changelog and is derived from the commits.
- Release: branch `release/x.y.z` from `develop` → bump version and CHANGELOG → PR to `main` → tag `vX.Y.Z` on `main` → back-merge `main` → `develop` via PR.
- Hotfix: the same, starting from `main` with `hotfix/x.y.z`.

### 6. TDD (red → green → refactor)

- Write the tests **first** for behaviour: inputs/outputs, `model()` / `ControlValueAccessor`, keyboard, ARIA, focus, disabled and loading states, i18n `de`/`en` (texts and number formats).
- Tokens: a test asserts that `tokens.css` is generated from `tokens.json`; a test asserts that the defined contrast pairs meet WCAG AA.
- Appearance: Storybook stories plus visual regression tests (light/dark, `de`/`en`, accents). They serve acceptance, not as TDD drivers. axe checks run on every story.
- **Every commit is green.** The red phase is not committed: show the owner the failing test run as evidence, then commit test and implementation together.
- Test runner: Vitest via the Angular builder (Angular 22 default).

### 7. Pane conformance

Check every UI change against `docs/explanation/brand-book.md` and the component docs, and state the result in the PR (use the `pane-conformance` skill).

### 8. Security

- No secrets, no `.env` files, no tokens in code, logs or URLs.
- Commits only with the owner's noreply address (set globally – verify, never change).

### 9. Language

- **English** for everything in the repository: branch names, commit messages, tags, release notes, PR titles and descriptions, issues, labels, code (identifiers, comments, test names, error messages), docs, CHANGELOG, this file, skills, commands and templates.
- Exception: German content that is part of the product, e.g. the built-in `de` texts in `PN_TEXTS_DE` and German test data for i18n.
- Talk to the owner in **German**, including when presenting commits or PRs for approval; the text that goes into the repository stays English.

### 10. Documentation

- User docs follow **Diátaxis**: `docs/tutorials/`, `docs/how-to/`, `docs/reference/`, `docs/explanation/`. Storybook stories are the living reference.
- Architecture follows a lean **arc42** in `docs/architecture/` (sections 1–12; 6 and 7 short; 9 links to the ADRs).
- Every non-obvious decision gets a numbered **ADR** in MADR format in `docs/adr/`.
- Policies in `docs/policies/`: versioning and deprecation, browser support, accessibility.
- Every new major version gets a migration guide `docs/migration/vX.md`.
- Docs are updated **in the same PR** as the code.

### 11. Diagrams

- All diagrams are D2 files in `docs/diagrams/`, rendered with `--layout=tala` to SVG; the SVG is committed next to the `.d2` file.
- Every diagram imports `docs/diagrams/_style.d2`; no per-diagram styles.
- The D2 version is pinned and verified by checksum; `pnpm docs:diagrams` renders, CI fails if an SVG does not match its source.

## Definition of Done (every step and PR)

- [ ] `pnpm lint`, `pnpm test` and `pnpm build` are green (and the checks that exist: pinning, tokens, diagrams, Storybook, visual).
- [ ] Tests were written first for new behaviour.
- [ ] Docs are updated (Diátaxis, arc42, an ADR if a decision was made).
- [ ] Changed diagrams are re-rendered.
- [ ] `CHANGELOG.md` → `Unreleased` is updated.
- [ ] UI changes are checked against the brand book and component docs; the result is in the PR.
- [ ] The `pr-reviewer` agent reviewed the branch before the PR; its findings are addressed.
- [ ] Every commit and every outward action was approved by the owner.

## Working style

- Work step by step; after each step report briefly (in German) what is done and what comes next.
- Prefer the project skills in `.claude/skills/` for recurring workflows (new component, commit, PR, release, hotfix, conformance, pinning).
- When the specification and the reference artifact disagree, the docs in this repository win – report the difference to the owner.
- Never read or print secrets; never change global Git or system configuration.
