# 2 Constraints

## Technical

| Constraint | Background |
|---|---|
| Angular 22, standalone components, signals, zoneless, `strictTemplates` | Stack of all apps |
| TypeScript 6.0 | Required by Angular 22 (`>=6.0 <6.1`) |
| Node.js 26 LTS, pnpm (no corepack) | Exact versions in `.nvmrc`, `engines`, `packageManager` |
| The specification is the source of truth | `docs/explanation/brand-book.md`, `docs/reference/components/`, `tokens.json` |
| `components.css` is used unchanged | Same look as the reference implementation; only its last section belongs to the Angular port ([ADR-0013](../adr/0013-no-runtime-component-styles.md)) |
| Apps may serve a strict Content Security Policy (`style-src 'self'`, no nonce) | FinTrack does; components bring no CSS at runtime ([ADR-0013](../adr/0013-no-runtime-component-styles.md)) |
| No runtime dependencies besides Angular | Bundle size, self-hosting |
| Apps later use NestJS 12, TypeORM, PostgreSQL and run as PWA | Pane must work offline and in installed PWAs |
| Development on Windows, CI on Linux | All scripts are cross-platform Node scripts |

## Organisational

| Constraint | Background |
|---|---|
| Apache-2.0; Geist under OFL-1.1; no bank logos | [ADR-0008](../adr/0008-copyright-and-font-licensing.md) |
| Git Flow with merge commits, PRs for every change | [ADR-0002](../adr/0002-git-flow-with-merge-commits.md) |
| Every commit, push, merge, tag and release approved by the owner (with recorded exceptions) | `CLAUDE.md` rule 3 |
| Exact versions, updates via Dependabot | [ADR-0004](../adr/0004-pin-exact-versions.md) |
| English in the repository | [ADR-0010](../adr/0010-english-in-the-repository.md) |
| Published to npm as `@manni2805/pane`; a later move to an organisation renames the package as a breaking change | [ADR-0012](../adr/0012-publish-to-npm.md) |
