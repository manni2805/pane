# Changelog

All notable changes to the `@manni2805/pane` package are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Entries are derived from the Conventional Commits on `develop`.

The package version is independent of the version of the Pane specification it implements; the history of the specification is kept in `docs/reference/spec-changelog.md`.

## [Unreleased]

### Added

- Repository bootstrap: Apache-2.0 license, NOTICE, line ending and editor settings, pinned Node.js version.
- Claude Code setup: `CLAUDE.md` working agreement, permission rules and format hook, project skills, read-only PR reviewer agent.
- Contributing guide and development documentation.
- Angular 22 workspace with the library `@manni2805/pane` (prefix `pn`), strict TypeScript and template checks, Vitest unit tests.
- `PANE_SPEC_VERSION`: the version of the Pane specification the package implements (3.17.1).
- ESLint (angular-eslint, typescript-eslint) and Prettier.
- Pinning check `pnpm check:pinning` for dependencies, Node and pnpm versions, GitHub Actions, container images and tool checksums.
- Git hooks with lefthook: commitlint (body required) and Prettier/ESLint on staged files.
- GitHub Actions CI (install, pinning, commit messages, lint, test, build) and Dependabot for npm and actions.

[Unreleased]: https://github.com/manni2805/pane/commits/develop
