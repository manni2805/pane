# How to handle a security report

This guide is for the maintainer. It follows the promise in [`SECURITY.md`](../../SECURITY.md): a first answer within 14 days as a goal, a fix in a temporary private fork, a hotfix release and a published advisory.

## 1. Receive the report

A report through **Security → Report a vulnerability** arrives as a **draft security advisory** under **Security → Advisories**. Only the maintainer and the reporter can see it, and GitHub sends a notification.

Make sure these notifications reach you: watch the repository with at least **Security alerts** (**Watch → Custom**), and check in your GitHub notification settings that security alerts are delivered by email or on the web.

## 2. Answer within 14 days

Reply in the advisory's comments. The first answer can be short:

- **Received:** thanks, you are looking into it.
- **Question:** you need a version, a reproduction or more detail.
- **Not a vulnerability:** say why, for example because it is outside the scope in `SECURITY.md`, then close the advisory.

## 3. Assess it

Fill in the advisory: the affected package `@manni2805/pane`, the affected and patched versions, the severity (CVSS) and the weakness (CWE).

Decide how to fix it:

| Case | Where to fix |
| --- | --- |
| The published package is affected | temporary private fork (step 4) |
| Low severity, outside the published package (for example a dev-only dependency) | in the open, with a normal pull request to `develop` |

## 4. Fix it in a temporary private fork

1. In the advisory, choose **Start a temporary private fork**. Invite the reporter as a collaborator if they want to help or review.
2. In the fork, branch `hotfix/x.y.z` from `main`, following Git Flow (`CLAUDE.md` rule 1 and rule 5).
3. Write the test first, then the fix. Update `CHANGELOG.md` under `### Security`.
4. **GitHub Actions do not run in temporary private forks.** Run the checks locally before you open the pull request:
   - `pnpm lint`
   - `pnpm test`
   - `pnpm build`
   - `pnpm check:pinning`
5. Open the pull request in the fork, targeting `main`.

Before you merge, check in the advisory that the merge creates a **merge commit** and targets the right branch. Our rules allow no squash or rebase merges.

## 5. Release

1. Merge the pull request from the advisory.
2. Tag `vX.Y.Z` on `main` and publish the release, as for any hotfix.
3. Back-merge `main` into `develop` through a pull request.
4. Check that CI on `main` is green.

## 6. Publish the advisory

1. Request a CVE in the advisory if the issue warrants one.
2. Credit the reporter, unless they prefer not to be named.
3. Publish the advisory. Dependabot then warns every project that uses an affected version, FinTrack included.

## 7. Afterwards

If the report showed a gap in our checks, add a test, a lint rule or a CodeQL query, so the same kind of problem is caught earlier next time.
