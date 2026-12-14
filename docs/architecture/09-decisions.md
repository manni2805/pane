# 9 Architecture decisions

All decisions are recorded as ADRs in [`docs/adr/`](../adr/README.md). The most important ones for the architecture:

- [ADR-0003](../adr/0003-package-version-independent-of-specification.md) – package version `0.x`, independent of the specification version
- [ADR-0004](../adr/0004-pin-exact-versions.md) – exact versions and minimum release age
- [ADR-0005](../adr/0005-vitest-as-unit-test-runner.md) – Vitest as unit test runner
- [ADR-0007](../adr/0007-d2-with-tala-pinned-binary.md) – diagrams with D2 and TALA
- [ADR-0009](../adr/0009-angular-library-builder.md) – `@angular/build:library` instead of ng-packagr
- [ADR-0011](../adr/0011-storybook-and-playwright-visual-tests.md) – Storybook (webpack) and our own Playwright suite for axe and screenshots
- [ADR-0012](../adr/0012-publish-to-npm.md) – publish to npm through trusted publishing, the first release by hand
- [ADR-0013](../adr/0013-no-runtime-component-styles.md) – component CSS lives in `components.css`; no styles at runtime, so Pane works with `style-src 'self'`
- [ADR-0014](../adr/0014-secondary-entry-points.md) – one secondary entry point per component (`@manni2805/pane/button`, …); the primary entry `@manni2805/pane` re-exports them, so apps load only the components a page uses
