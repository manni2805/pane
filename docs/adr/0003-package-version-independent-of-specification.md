# 0003 – Package version independent of the specification version

- Status: accepted
- Date: 2026-12-01
- Deciders: the owner (@manni2805)

## Context and problem statement

The Pane design system already has a version history (1.0.0 to 3.17.1) as a specification with a React prototype. The Angular package starts now and its API will change while components are ported. Which version does the package start with?

## Considered options

1. Start the package at 3.17.1, the version of the specification
2. Start at 0.1.0 and record the specification version separately

## Decision outcome

Chosen option: "0.1.0 with a separate specification version", because the Angular API is not stable yet. Under Semantic Versioning, `0.x` signals exactly that, while 3.17.1 would promise a stability the package does not have.

- The first release is `0.1.0`; until then the version in `package.json` is `0.0.0`.
- The implemented specification version is exported as `PANE_SPEC_VERSION` and named in the README.
- The history of the specification is kept unchanged in `docs/reference/spec-changelog.md`; `CHANGELOG.md` covers the package only.
- `1.0.0` is released once the components FinTrack needs are ported and their API is considered stable.

### Consequences

- Good: breaking changes during the port are allowed in minor versions of `0.x` without misleading consumers.
- Good: apps can see both versions and know which rules apply.
- Bad: two version numbers to explain; the README and this ADR do that.
