# 0004 – Pin exact versions and wait 7 days for new releases

- Status: accepted
- Date: 2026-12-01
- Deciders: the owner (@manni2805)

## Context and problem statement

Builds must be reproducible on Windows and in Linux CI, and a compromised or broken release of a dependency must not reach the repository unnoticed. How strictly do we pin versions?

## Considered options

1. Semver ranges with a lockfile
2. Exact versions everywhere, updates only through reviewed Dependabot pull requests
3. Exact versions plus a minimum release age for new versions

## Decision outcome

Chosen option: "Exact versions plus a minimum release age", because a lockfile alone does not stop a range from pulling a new version on `pnpm add`, and most malicious package versions are detected and removed within days.

- `package.json`: exact versions only; `.npmrc` and `pnpm-workspace.yaml`: `save-exact`/`saveExact` and `engine-strict`/`engineStrict`.
- `pnpm-workspace.yaml`: `minimumReleaseAge: 10080` (7 days); Dependabot uses a `cooldown` of 7 days as well.
- Tools: `packageManager` pins pnpm, `.nvmrc` and `engines.node` pin Node; CI reads `.nvmrc`.
- GitHub Actions by commit SHA with the version as a comment; container images by digest; D2 by version and checksum (ADR-0007).
- Install scripts of dependencies are disabled unless allowed in `allowBuilds`.
- Security fixes of transitive dependencies: `overrides` in `pnpm-workspace.yaml`, exact and as narrow as possible. pnpm 12 no longer reads `pnpm.overrides` in `package.json`.
- `tools/check-pinning.mjs` (`pnpm check:pinning`) fails in CI on any range, also in these overrides.
- Exception: `peerDependencies` of the published library keep ranges (`>=22.0.0 <23.0.0`), because consuming apps need them to resolve Angular.

Finding during setup: pnpm saves a range when one is typed on the command line (`pnpm add x@^1`), even with `saveExact`. Dependencies are therefore added without a range; the pinning check catches mistakes.

### Consequences

- Good: identical installs everywhere; updates are visible, reviewed pull requests.
- Good: protection against freshly published malicious versions.
- Bad: security fixes arrive up to 7 days later unless added deliberately.
- Bad: more update pull requests to review.
