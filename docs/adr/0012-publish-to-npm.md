# 0012 – Publish to npm through trusted publishing, the first release by hand

- Status: accepted
- Date: 2026-12-07
- Deciders: the owner (@manni2805)

## Context and problem statement

FinTrack and the other apps install Pane as a package. Where do we publish it, and how does a release reach the registry without a long-lived secret, while every release stays under the owner's control?

The architecture constraints said until now that Pane is published to npm only after the move to a GitHub organisation, to avoid a later rename. The owner decided on 2026-12-07 to publish now under the personal scope `@manni2805/pane`, so that FinTrack gets versioned releases and Dependabot updates. A move to an organisation later renames the package as a breaking change: a new package under the organisation scope, a migration guide, and `npm deprecate` on the old name.

## Considered options

1. npm, public, published by the release workflow through trusted publishing (OIDC)
2. npm, public, published by the release workflow with an access token stored as a GitHub secret
3. GitHub Packages

## Decision outcome

Chosen option: "npm through trusted publishing", because it needs no stored token and npm adds a provenance statement automatically. GitHub Packages needs a token even to install a public package, in every app and every CI.

- `.github/workflows/release.yml` runs when the owner publishes a GitHub release for a tag `vX.Y.Z` on `main`.
  - **Build and pack** checks that the tag is on `main` and that tag, versions, changelog and package metadata agree (`tools/verify-release.mjs`). It runs lint, tests and build, and keeps the packed tarball as the artifact `npm-package`.
  - **Publish to npm** runs in the GitHub environment `npm`, which needs the owner's approval. Only this job gets `id-token: write`. It stages exactly the tarball of the first job with `npm stage publish`; the version becomes public only when the owner approves it on npmjs.com with two-factor authentication (staged publishing, decided 2026-12-08 before 0.2.0). The trusted publisher on npm allows neither `npm publish` nor `npm dist-tag`, so whoever controls the GitHub account or the workflow still cannot publish without the owner's second factor. A version with a pre-release part (for example `1.0.0-rc.1`) goes to the dist-tag `next` and must be published as a GitHub pre-release; every other version goes to `latest`.
- npm can only configure a trusted publisher in the settings of a package that exists. So **the first release, 0.1.0, is published by hand**: the owner downloads the `npm-package` artifact and runs `npm publish <tarball>` with two-factor authentication. The publish job stays off until the repository variable `NPM_TRUSTED_PUBLISHING` is `true`. After the first release the owner configures the trusted publisher on npm (workflow `release.yml`, environment `npm`), sets the variable, and disallows token publishing for the package.
- Claude never publishes (`.claude/settings.json` denies `npm publish` and `pnpm publish`).

### Consequences

- Good: no npm token is ever stored at GitHub. Every release from 0.2.0 on has a provenance statement that links it to this repository and workflow.
- Good: two gates, a published GitHub release and the approval of the `npm` environment. The tarball on npm is the one the checks ran against.
- Bad: 0.1.0 has no provenance statement, and the first publish is a manual step.
- Bad: trusted publishing needs npm 11.5.1 or later and Node 22.14 or later. Node 26 from `.nvmrc` brings a newer npm.
- Bad: the workflow file name `release.yml` and the `repository.url` in `projects/pane/package.json` must match the npm settings exactly. `tools/verify-release.mjs` checks the URL.
