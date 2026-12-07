# GitHub settings checklist

Settings of the repository `manni2805/pane` that the rules in `CLAUDE.md` rely on. The owner is the only maintainer and cannot approve their own pull requests, so protection works through **required pull requests and green checks**, not approvals.

Every `gh` command below changes settings and is only run after the owner's approval.

> **Prerequisite:** rulesets (branch protection) and private vulnerability reporting are only available for **public repositories** or with **GitHub Pro / an organisation plan**; on a private repository of a free plan GitHub answers with HTTP 403 (rulesets) or 404 (vulnerability reporting). The repository is public since 2026-12-01 and every setting below is applied.

## General

| Setting | Value | Status (2026-12-01) |
|---|---|---|
| Default branch | `develop` | ✅ set |
| Allow merge commits | on | ✅ |
| Allow squash merging | **off** | ✅ |
| Allow rebase merging | **off** | ✅ |
| Automatically delete head branches | on (protected branches are never deleted) | ✅ |
| Always suggest updating pull request branches | on | ✅ |
| Discussions | on after the move to an organisation | – |

```sh
gh repo edit manni2805/pane --default-branch develop \
  --enable-merge-commit --enable-squash-merge=false --enable-rebase-merge=false \
  --delete-branch-on-merge --allow-update-branch
```

## Rulesets for `main` and `develop`

One ruleset, target branches `main` and `develop` (✅ active since 2026-12-01):

| Rule | Value |
|---|---|
| Restrict deletions | on |
| Block force pushes | on |
| Require a pull request before merging | on, **0 required approvals**, dismiss stale reviews off, require conversation resolution on |
| Allowed merge methods | merge commit only |
| Require status checks to pass | on, branches must be up to date: `Install (frozen lockfile)`, `Pinning check`, `Commit messages`, `Lint`, `Test`, `Build`, `Tokens up to date`, `Diagrams up to date`, `Storybook build`, `Visual and accessibility tests`; each check must come from GitHub Actions (`integration_id` 15368) |
| Require linear history | **off** (merge commits are required by Git Flow) |
| Require signed commits | off |
| Bypass list | none |

```sh
gh api --method POST repos/manni2805/pane/rulesets --input docs/github-ruleset.json
```

The ruleset is kept in [`github-ruleset.json`](github-ruleset.json) so that it can be reviewed and re-applied.

`Commit messages` runs on pull requests only, which is where the rule applies.

## Security

| Setting | Value | Status (2026-12-01) |
|---|---|---|
| Private vulnerability reporting | on (needs a public repository) – referenced by `SECURITY.md` | ✅ |
| Dependabot alerts | on | ✅ |
| Dependabot security updates | on | ✅ |
| Dependency graph | on | ✅ (always on for public repositories) |
| Secret scanning and push protection | on (public repositories or GitHub Advanced Security) | ✅ |
| Code scanning | CodeQL default setup (JavaScript/TypeScript and Actions), on pull requests and weekly | ✅ (since 2026-12-07) |
| Actions: workflow permissions | read repository contents only; do not allow Actions to create or approve pull requests | ✅ |
| Actions: allowed actions | all actions pinned by SHA (enforced by `pnpm check:pinning`) | ✅ |

```sh
gh api --method PUT repos/manni2805/pane/vulnerability-alerts
gh api --method PUT repos/manni2805/pane/automated-security-fixes
gh api --method PUT repos/manni2805/pane/private-vulnerability-reporting
gh api --method PATCH repos/manni2805/pane \n  -f "security_and_analysis[secret_scanning][status]=enabled" \n  -f "security_and_analysis[secret_scanning_push_protection][status]=enabled"
gh api --method PUT repos/manni2805/pane/actions/permissions/workflow \
  -f default_workflow_permissions=read -F can_approve_pull_request_reviews=false
```

## Labels

Used by Dependabot and the issue forms: `dependencies`, `bug`, `enhancement`, `component` (✅ all present).

```sh
gh label create dependencies --color 0366d6 --description "Dependency updates"
gh label create component --color 0b6b70 --description "Component requests"
```

## Topics

✅ `angular`, `design-system`, `design-tokens`, `component-library`, `ui-components`, `accessibility`.

```sh
gh repo edit manni2805/pane \n  --add-topic angular,design-system,design-tokens,component-library,ui-components,accessibility
```

## Releases to npm

Needed by `.github/workflows/release.yml` ([ADR-0012](adr/0012-publish-to-npm.md), [how-to](how-to/publish-a-release.md)).

| Setting | Value | Status |
|---|---|---|
| Tag ruleset `v*` | only the owner creates, updates or deletes release tags | open |
| Environment `npm` | required reviewer: the owner; deployment tags `v*`; no secrets | open |
| Variable `NPM_TRUSTED_PUBLISHING` | `true` only after 0.1.0 is on npm and the trusted publisher is configured | open (after 0.1.0) |
| npm package settings | trusted publisher: `manni2805/pane`, workflow `release.yml`, environment `npm`; publishing access "Require two-factor authentication and disallow tokens" | open (after 0.1.0) |

## After moving to an organisation

- Enable Discussions and point `SUPPORT.md` and the issue form config to them.
- Enable "Report content" for repository admins (referenced by `CODE_OF_CONDUCT.md`).
- Update `CODEOWNERS` and the URLs in the docs.
- Publish the package under the organisation scope as a breaking change and deprecate `@manni2805/pane` ([ADR-0012](adr/0012-publish-to-npm.md)).
