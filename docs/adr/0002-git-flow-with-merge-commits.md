# 0002 – Git Flow with merge commits

- Status: accepted
- Date: 2026-12-01
- Deciders: the owner (@manni2805)

## Context and problem statement

Pane is consumed by several apps that upgrade deliberately. Releases must be identifiable, and the path of every change into a release must stay traceable. Which branching model and merge strategy do we use?

## Considered options

1. Trunk-based development with squash merges
2. GitHub Flow (one `main`, feature branches)
3. Git Flow (`main`, `develop`, `feature/*`, `release/*`, `hotfix/*`) with merge commits

## Decision outcome

Chosen option: "Git Flow with merge commits", because releases get their own branch for version bump and changelog, hotfixes can be made from `main` without unreleased work, and merge commits keep every reviewed commit and the pull request boundary in the history.

- `main` holds releases only, each tagged `vX.Y.Z`; `develop` is the default branch.
- Every integration is a pull request merged with a merge commit (`--no-ff`); local merges also use `--no-ff`.
- Squash and rebase merges and force pushes to shared branches are not allowed. "Require linear history" stays off on GitHub.

### Consequences

- Good: release and hotfix flows are explicit (see `docs/diagrams/git-flow-release.svg`).
- Good: each commit keeps its Conventional Commit message, which the changelog is derived from.
- Bad: the history is not linear and contains merge commits, including back-merges from `main` into `develop`.
- Bad: more branches to keep in sync than with trunk-based development.
