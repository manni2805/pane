---
name: release-finish
description: Finish a release or hotfix after its PR into main is merged – tag vX.Y.Z on main, create the GitHub release and back-merge main into develop via PR.
argument-hint: "<x.y.z>"
disable-model-invocation: true
---

# Finish release $ARGUMENTS

Every outward step below needs the owner's OK (CLAUDE.md rule 3).

1. **Check.** The PR `release/$ARGUMENTS` (or `hotfix/$ARGUMENTS`) → `main` is merged with a merge commit and CI on `main` is green.
2. **Tag.** `git switch main`, `git pull --ff-only`, then an annotated tag on the merge commit:
   `git tag -a v$ARGUMENTS -m "Pane $ARGUMENTS"` – show the owner the commit it points to, then `git push origin v$ARGUMENTS`.
3. **GitHub release.** Release notes in English from the `CHANGELOG.md` section of `$ARGUMENTS` (written to a file):
   `gh release create v$ARGUMENTS --title "Pane $ARGUMENTS" --notes-file <file> --verify-tag`.
   Versions `0.x` are marked `--prerelease` only if the owner asks for it.
4. **Back-merge.** Open a PR `main` → `develop`:
   `gh pr create --base develop --head main --title "chore(release): back-merge $ARGUMENTS into develop"`.
   Merge it with a merge commit after green CI and the owner's OK. If there are conflicts, resolve them on a branch `chore/back-merge-$ARGUMENTS` created from `main`, never by force-pushing.
5. **Clean up.** Delete the release branch on GitHub and locally (`git branch -d`, never `-D`).
6. **Report** to the owner: tag, release URL, back-merge PR.
