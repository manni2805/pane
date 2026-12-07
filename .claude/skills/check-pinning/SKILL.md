---
name: check-pinning
description: Verify that every dependency, tool, action and image is pinned to an exact version (CLAUDE.md rule 4). Use after changing dependencies, workflows, Docker images or tool versions, and before every PR.
---

# Check pinned versions

1. Run `pnpm check:pinning`. It fails on:
   - ranges (`^`, `~`, `>`, `<`, `*`, `x`, `latest`, tags, `||`, URLs without a commit) in any `package.json`;
   - a range under `overrides` in `pnpm-workspace.yaml`, or `pnpm.overrides` in `package.json` (pnpm 12 ignores it);
   - a `packageManager` value that is not `pnpm@<exact>`;
   - `engines.node` that is not exact or differs from `.nvmrc`;
   - a GitHub Action `uses:` without a 40-character commit SHA and a `# vX.Y.Z` comment;
   - a container image without an `@sha256:` digest;
   - a tool version (D2) without a checksum entry.
2. Also check by hand what the script cannot see:
   - `.npmrc` still contains `save-exact=true` and `engine-strict=true`;
   - `pnpm-lock.yaml` is committed and matches (`pnpm install --frozen-lockfile` succeeds);
   - new dependencies were added with an exact version and are at least 7 days old (`minimumReleaseAge`);
   - versions are documented where the rules ask for it (D2 in `docs/development.md` and the ADR).
3. Updates of pinned versions come only through Dependabot PRs approved by the owner. Do not bump versions as a side effect of other work.
4. Report the result as a short list; for every violation name the file and the line.
