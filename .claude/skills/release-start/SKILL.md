---
name: release-start
description: Start a release – create release/x.y.z from develop, bump the version and turn the Unreleased changelog into the release section, then open the PR to main.
argument-hint: '<x.y.z>'
disable-model-invocation: true
---

# Start release $ARGUMENTS

Rules: CLAUDE.md rules 1, 3, 5 and `docs/policies/versioning-and-deprecation.md`.

1. **Choose the version.** Read `CHANGELOG.md` → `Unreleased` and the commits since the last tag (`git log <last-tag>..develop`). Any `!`/`BREAKING CHANGE` → major (in `0.x`: minor); any `feat` → minor; otherwise patch. If `$ARGUMENTS` disagrees with this, tell the owner.
2. **Branch.** `git switch develop`, `git pull --ff-only`, `git switch -c release/$ARGUMENTS`.
3. **Bump.** Set `"version": "$ARGUMENTS"` in the root `package.json` and in `projects/pane/package.json` (no `pnpm version` tag creation).
4. **Changelog.** Move the `Unreleased` entries into `## [$ARGUMENTS] - YYYY-MM-DD` (Keep a Changelog), leave an empty `Unreleased`, update the compare links at the bottom.
5. **Major version?** Add `docs/migration/v<major>.md` and link it from the changelog.
6. **Verify.** All checks green (see the `feature-pr` skill, step 1), and `pnpm release:verify v$ARGUMENTS` reports the release as ready.
7. **Commit.** `chore(release): prepare $ARGUMENTS` with a body listing the highlights (`prepare-commit` skill).
8. **Approval and PR.** Show the owner the changelog section and the diff. After their OK: push and `gh pr create --base main --head release/$ARGUMENTS --title "chore(release): $ARGUMENTS"`.
9. Continue with the `release-finish` skill after the PR is merged.
