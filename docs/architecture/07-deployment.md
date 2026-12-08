# 7 Deployment view

- Pane is distributed as the npm package `@manni2805/pane` (Angular Package Format, built by `@angular/build:library` into `dist/pane`).
- Releases are tagged `vX.Y.Z` on `main` and published as GitHub releases. The workflow `release.yml` builds and packs the package and stages it on npm through trusted publishing after the owner approves the `npm` environment; the owner then approves the staged version on npmjs.com with 2FA; 0.1.0 is published by hand ([ADR-0012](../adr/0012-publish-to-npm.md), [how-to](../how-to/publish-a-release.md)).
- Apps install an exact version and add `tokens.css`, `components.css` and the fonts to their global styles; the components are tree-shaken by the app build.
- Storybook is built as a static site (`storybook-static/`) in CI and kept as a workflow artifact for 7 days; it is not deployed yet.
