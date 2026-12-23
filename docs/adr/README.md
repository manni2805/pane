# Architecture decision records

Every decision that is not obvious from the code is recorded here as an ADR in the [MADR](https://adr.github.io/madr/) format (template: [`template.md`](template.md)). ADRs are numbered and never deleted: a changed decision gets a new ADR that supersedes the old one, and the old one is marked `superseded by ADR-NNNN`.

| ADR | Title | Status |
|---|---|---|
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions | accepted |
| [0002](0002-git-flow-with-merge-commits.md) | Git Flow with merge commits | accepted |
| [0003](0003-package-version-independent-of-specification.md) | Package version independent of the specification version | accepted |
| [0004](0004-pin-exact-versions.md) | Pin exact versions and wait 7 days for new releases | accepted |
| [0005](0005-vitest-as-unit-test-runner.md) | Vitest through the Angular builder as unit test runner | accepted |
| [0006](0006-lefthook-for-git-hooks.md) | lefthook for Git hooks | accepted |
| [0007](0007-d2-with-tala-pinned-binary.md) | D2 with TALA, pinned binary verified by checksum | accepted |
| [0008](0008-copyright-and-font-licensing.md) | Copyright "The Pane Authors" and Geist under OFL | accepted |
| [0009](0009-angular-library-builder.md) | Angular library builder instead of ng-packagr | accepted |
| [0010](0010-english-in-the-repository.md) | English in the repository | accepted |
| [0011](0011-storybook-and-playwright-visual-tests.md) | Storybook with webpack, visual and axe tests with our own Playwright suite | accepted |
| [0012](0012-publish-to-npm.md) | Publish to npm through trusted publishing, the first release by hand | accepted |
| [0013](0013-no-runtime-component-styles.md) | Component CSS lives in components.css, no styles at runtime | accepted |
| [0014](0014-secondary-entry-points.md) | Secondary entry points, one per component | accepted |
| [0015](0015-sortable-list-as-its-own-component.md) | A sortable list as a component of its own | accepted |

## Writing a new ADR

1. Copy `template.md` to `NNNN-short-title.md` with the next number.
2. Fill in context, options, decision and consequences; keep it short.
3. Add it to the table above and link it from the arc42 section it affects.
4. Commit it in the same pull request as the change it explains.
