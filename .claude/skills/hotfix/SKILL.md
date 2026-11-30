---
name: hotfix
description: Fix a bug in a released version – branch hotfix/x.y.z from main, fix it test-first, bump the patch version and open the PR to main.
argument-hint: "<x.y.z>"
disable-model-invocation: true
---

# Hotfix $ARGUMENTS

Rules: CLAUDE.md rules 1, 3, 5 and 6.

1. **Version.** `$ARGUMENTS` must be the next patch version after the latest tag on `main` (`git describe --tags --abbrev=0 main`).
2. **Branch.** `git switch main`, `git pull --ff-only`, `git switch -c hotfix/$ARGUMENTS`.
3. **Reproduce with a test first** (red), then fix (green). Keep the change minimal – no features, no refactoring beyond the fix.
4. **Bump and changelog.** Version `$ARGUMENTS` in both `package.json` files; `CHANGELOG.md` gets `## [$ARGUMENTS] - YYYY-MM-DD` with a `Fixed` entry.
5. **Verify.** All checks green.
6. **Commits.** `fix(<scope>): …` for the fix, `chore(release): prepare $ARGUMENTS` for the bump (`prepare-commit` skill).
7. **Approval and PR.** After the owner's OK: push and `gh pr create --base main --head hotfix/$ARGUMENTS`.
8. After the merge, continue with the `release-finish` skill (tag, release, back-merge `main` → `develop`).
