# How to publish a release to npm

This guide is for the maintainer. It complements the `release-start` and `release-finish` skills. The decision behind it is [ADR-0012](../adr/0012-publish-to-npm.md).

## Once: prepare npm and GitHub

1. **npm account** `manni2805` with two-factor authentication for authorization and publishing. The address of the account appears in the public metadata of every published version, so use one that may be public.
2. **GitHub environment `npm`:** go to **Settings → Environments → New environment** and name it `npm`. Then:
   - **Required reviewers:** yourself.
   - **Deployment branches and tags:** selected tags, pattern `v*`.
   - No secrets.
3. **Tag ruleset:** go to **Settings → Rules → Rulesets → New tag ruleset**, target `v*`, restrict creations, updates and deletions to yourself. Only you can then create release tags, which the `npm` environment trusts.
4. **Do not set the repository variable `NPM_TRUSTED_PUBLISHING` yet.** Until it is `true`, the workflow only builds and packs.

## Every release

1. **Release branch:** follow the `release-start` skill. You get `release/x.y.z` with the version, the changelog section and a pull request into `main`.
2. **Check:** before the pull request, `pnpm release:verify vX.Y.Z` must say the release is ready.
3. **Merge and tag:** after the merge, follow the `release-finish` skill. It tags `vX.Y.Z` on `main` and publishes the GitHub release.
4. **Release workflow:** **Actions → Release**:
   - **Build and pack** checks the tag, runs the checks and keeps the tarball as the artifact `npm-package`.
   - **Publish to npm** waits for your approval in the `npm` environment, then stages the version on npm (`npm stage publish`). It runs only from the second release on; see below.
5. **Approve on npm:** the staged version is not public yet. On npmjs.com, open the package → **Staged versions**, check the version and approve it with two-factor authentication (or run `npm stage list @manni2805/pane` and `npm stage approve <stage-id>` with 2FA).
6. **Verify:**
   - `npm view @manni2805/pane version` shows the new version.
   - The npm page shows the provenance statement (from 0.2.0 on).
7. **Back-merge** `main` into `develop` (`release-finish` skill).

## The first release (0.1.0): publish by hand

npm can only set up trusted publishing for a package that already exists, so 0.1.0 goes up by hand:

1. In the finished **Build and pack** run, download the artifact `npm-package` and unzip it. You get `manni2805-pane-0.1.0.tgz`.
2. Check what goes out:

   ```sh
   tar -tzf manni2805-pane-0.1.0.tgz
   ```

3. Sign in and publish the tarball. npm asks for your second factor:

   ```sh
   npm login
   npm publish manni2805-pane-0.1.0.tgz --access public
   ```

4. On npmjs.com, open the package settings:
   - **Trusted Publisher → GitHub Actions:** organization or user `manni2805`, repository `pane`, workflow `release.yml`, environment `npm`. Under **Allowed actions** leave **Allow npm publish** and **Allow npm dist-tag** unchecked: the workflow may only stage, and every version needs your approval with 2FA on npm.
   - **Publishing access:** "Require two-factor authentication and disallow tokens".
5. On GitHub, set the repository variable `NPM_TRUSTED_PUBLISHING` to `true` (**Settings → Secrets and variables → Actions → Variables**). From then on the workflow publishes every release after your approval.

## If something goes wrong

- **Build and pack fails:** nothing is published, but the tag and the GitHub release already exist on `main`. Fix the cause on `develop` and release the next patch version rather than moving the tag.
- **A broken version is on npm:** do not unpublish. Publish a fixed patch version and deprecate the broken one:

  ```sh
  npm deprecate @manni2805/pane@x.y.z "Broken, use x.y.z+1"
  ```
