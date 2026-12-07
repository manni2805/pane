# 11 Risks and technical debt

| Risk / debt | Impact | Mitigation |
|---|---|---|
| The Angular port drifts from the reference implementation (markup, classes). | Inconsistent look; `components.css` does not apply. | Port markup 1:1; visual tests; conformance check; specification wins on conflicts. |
| `@angular/build:library` is new in Angular 22. | Unknown edge cases in packaging. | Verified output (APF); switching back to ng-packagr is a small change ([ADR-0009](../adr/0009-angular-library-builder.md)). |
| jsdom has no layout. | Focus or keyboard bugs that depend on layout go unnoticed in unit tests. | Storybook and Playwright checks; browser mode for single suites if needed. |
| Screenshot tests are sensitive to font rendering. | Flaky visual tests across platforms. | Baselines only from the pinned Linux Docker image, locally and in CI. |
| Soft chart colours are below 3:1 by design. | Lower contrast for charts when apps opt in. | Never the default; warning note stays visible; excluded from the contrast test and documented. |
| Single maintainer who cannot approve own PRs on GitHub. | No second human review. | Required CI checks, `pr-reviewer` agent before every PR, owner approval of every outward action. |
| Known gaps from the specification: `MultiSelect`, `AvatarGroup`, `Toaster` without own docs. | Incomplete components. | Tracked as issues; documented in the component docs. |
| Package name under a personal scope, already on npm. | A move to an organisation renames the package; apps must switch. | Rename as a breaking change: new package under the organisation scope, migration guide, `npm deprecate` on `@manni2805/pane` pointing to the new name ([ADR-0012](../adr/0012-publish-to-npm.md)). |
