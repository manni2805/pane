# 0006 – lefthook for Git hooks

- Status: accepted
- Date: 2026-12-01
- Deciders: the owner (@manni2805)

## Context and problem statement

Commit messages must follow Conventional Commits with a body, checked before a commit exists. The hooks must work on Windows (PowerShell, Git for Windows) and Linux. Which hook manager do we use?

## Considered options

1. husky – shell scripts in `.husky/`
2. lefthook – one YAML file, a single Go binary
3. No local hooks, CI only

## Decision outcome

Chosen option: "lefthook", because it runs the same way on Windows and Linux without relying on a POSIX shell, runs commands on staged files only and in parallel, and is configured in one readable file (`lefthook.yml`).

- `commit-msg`: commitlint (`commitlint.config.mjs`: config-conventional, body required, at least 20 characters).
- `pre-commit`: Prettier and ESLint on the staged files.
- Hooks are installed by the `prepare` script on `pnpm install`; the package's own install script stays disabled (`allowBuilds`).
- CI checks the same commit rules, so skipping hooks locally does not let a bad message through.

### Consequences

- Good: early feedback; identical behaviour on both platforms.
- Bad: one more binary dependency (pinned like every other).
