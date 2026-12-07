---
name: release-finish
description: Finish a release or hotfix after its PR into main is merged – tag vX.Y.Z on main, create the GitHub release and back-merge main into develop via PR.
argument-hint: '<x.y.z>'
disable-model-invocation: true
---

# Finish release $ARGUMENTS

Every outward step below needs the owner's OK (CLAUDE.md rule 3).

1. **Check.** The PR `release/$ARGUMENTS` (or `hotfix/$ARGUMENTS`) → `main` is merged with a merge commit and CI on `main` is green.
2. **Tag.** `git switch main`, `git pull --ff-only`, then an annotated tag on the merge commit:
   `git tag -a v$ARGUMENTS -m "Pane $ARGUMENTS"` – show the owner the commit it points to, then `git push origin v$ARGUMENTS`.
3. **GitHub release.** Release notes in English from the `CHANGELOG.md` section of `$ARGUMENTS` (written to a file):
   `gh release create v$ARGUMENTS --title "Pane $ARGUMENTS" --notes-file <file> --verify-tag`.
   Add `--prerelease` exactly when the version has a pre-release part (for example `1.0.0-rc.1`); the release workflow fails otherwise.
4. **npm.** The GitHub release starts `.github/workflows/release.yml`. Tell the owner to approve the `npm` environment in the run, then check with `npm view @manni2805/pane version`. For 0.1.0 the publish job does not run yet: the owner publishes the `npm-package` artifact by hand (`docs/how-to/publish-a-release.md`). Claude never publishes.
5. **Back-merge.** Open a PR `main` → `develop`:
   `gh pr create --base develop --head main --title "chore(release): back-merge $ARGUMENTS into develop"`.
   Merge it with a merge commit after green CI and the owner's OK. If there are conflicts, resolve them on a branch `chore/back-merge-$ARGUMENTS` created from `main`, never by force-pushing.
6. **Clean up.** Delete the release branch on GitHub and locally (`git branch -d`, never `-D`).
7. **Report** to the owner: tag, release URL, npm version, back-merge PR.
