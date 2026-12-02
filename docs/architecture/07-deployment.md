# 7 Deployment view

- Pane is distributed as the npm package `@manni2805/pane` (Angular Package Format, built by `@angular/build:library` into `dist/pane`).
- Releases are tagged `vX.Y.Z` on `main` and published as GitHub releases. Publishing to the npm registry starts after the move to a GitHub organisation.
- Apps install an exact version and add `tokens.css`, `components.css` and the fonts to their global styles; the components are tree-shaken by the app build.
- Storybook is built as a static site (`storybook-static/`) in CI and kept as a workflow artifact for 7 days; it is not deployed yet.
