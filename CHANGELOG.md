# Changelog

All notable changes to the `@manni2805/pane` package are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Entries are derived from the Conventional Commits on `develop`.

The package version is independent of the version of the Pane specification it implements; the history of the specification is kept in `docs/reference/spec-changelog.md`.

## [Unreleased]

## [0.4.0] - 2026-12-23

### Added

- `PnSortableList` with `PnSortableRow` (`pn-sortable-list`, `pn-sortable-row`, `@manni2805/pane/sortable-list`): a list whose rows people put in another order – by dragging the handle at the end of a row, with the arrow keys, Home and End on it, or with the menu it opens on a tap. The app owns the order: `(moved)` reports `{ from, to }`, every move is read out, a sheet around the list scrolls at its edge, and `disabled` locks the order. New built-in texts `moveItem`, `moveUp`, `moveDown`, `moveToTop`, `moveToBottom` and `movedTo`; an app that provides `PN_TEXTS` without spreading `PN_TEXTS_DE` or `PN_TEXTS_EN` has to add them. The component is an addition of the package, not of the specification ([ADR-0015](docs/adr/0015-sortable-list-as-its-own-component.md)).

### Changed

- Development: Node.js 26.14.0 → 26.15.0 (`.nvmrc`, `engines`), a security release of Node.js. The published package is unchanged; contributors switch with `nvm install 26.15.0` and `nvm use 26.15.0`.

### Fixed

- `PnSheetComponent`: the grabber follows the finger even if the browser refuses to capture the pointer, e.g. because it is already gone. Before, the sheet threw a `NotFoundError` and moved without its dragging state. Tests of an app with jsdom 31.1 or newer, which has `setPointerCapture()`, no longer fail when they pull a sheet.
- `PnMultiSelect`: options with labels of three or more lines no longer overlap once the list is long enough to scroll; every option keeps the height of its label. `components.css` has the fix, the classes are unchanged.

### Security

- Development: `domutils` 4.0.2 → 4.1.2 under `beasties` (Angular build), which fixes six advisories, two of them high (GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr). `domutils` 2.8.0 stays under `pretty-error` (error output of the Storybook build): 2.x has no fixed release, and its parents do not run with 4.x. The published package contains neither and is unchanged.

## [0.3.0] - 2026-12-14

### Added

- `PnCodeField` (`pn-code-field`, `@manni2805/pane/code-field`): the field for one-time codes – one native input that lets only digits through (also from a pasted “123 456”; full-width, Arabic and Persian digits count), holds `length` of them (default 6; a digit too many is refused, a pasted complete code replaces everything), keeps leading zeros, reports the complete code with `(completed)` and announces an error that appears while it has the focus. `model()`, `ControlValueAccessor` and `focus()` as the other fields; classes `pn-code-field` and `pn-field-alert`.
- `PnSectionHeader` (`pn-section-header`): the header of a section – a heading of `level` 2–6 (level 2 in `title-2`, deeper levels in `title-3`) and at most one action: the built-in “Show all” (`showAll`, `(showAllClick)`, screen-reader label “Show all {what}” / “Alle anzeigen: {what}”) or an action of its own in the `pnAction` slot. New built-in texts `showAll` and `showAllOf`.
- `PnListRow`: `disabled` fades the row, takes away click and focus (a button row becomes a disabled button with `aria-disabled`), e.g. for choices that need a connection while offline (class `pn-row-item-disabled`).
- `PnButton`: `trailingIcon` puts a decorative icon after the label, e.g. `chevron-down`; it stays visible when the label is cut.
- `PnTextField`: `describedBy` appends ids of further describing elements, e.g. a checklist of password rules, after the field's own description.
- `PnAvatar`: `shape="square"` for logos of brands, banks and places – `radius-xs`, the whole picture, initials on `surface-2`, no person icon (class `pn-avatar-square`); it fills the icon tile of a list row.

### Changed

- The package implements the Pane specification 3.22.0 (`PANE_SPEC_VERSION`): 3.19.0 adds five of the features above to the component docs and `components.css`; 3.20.0 lets a `Dialog` hold the short form for signing in again after the session expired during an input (all other input stays in a `Sheet`); 3.21.0 adds the one-time code as its second step; 3.22.0 adds `PnCodeField` and the two changes below.
- `PnButton`: the label of a `block` button wraps to at most two lines before it is cut with “…”, and the button grows with it; with large text or at 320px the primary action stays readable. A label that fits on one line and every button without `block` look as before. Remove CSS of your own that lets these labels wrap.
- `PnSheetComponent`: a presented sheet measures the buttons at its bottom edge (`[pnActions]` or an element of the class `pn-sheet-actions`) and scrolls a control that gets the focus above them, a field with its label and two lines of hint or error (WCAG 2.4.11). Remove `scroll-margin` or `scroll-padding` of your own that made up for the buttons.
- The package is split into secondary entry points ([ADR-0014](docs/adr/0014-secondary-entry-points.md)): one per component, named after it in kebab-case (`@manni2805/pane/button`, `@manni2805/pane/list-row`, …), and `@manni2805/pane/core` for the version, icon paths, i18n and shared types. Each is a module file of its own, so an app bundler puts the components a lazy page uses into that page's chunk instead of the initial one (FinTrack: 46 kB less Pane in `main`, initial bundle 534 → 497 kB). `@manni2805/pane` re-exports all of them with the same names as before, so existing imports keep working; importing from the entry points directly is optional and loads the same code. Entry points below `@manni2805/pane/internal/` and names starting with `ɵ` are not API.
- Development: Node.js 26.13.1 → 26.14.0 (`.nvmrc`, `engines`). The published package is unchanged; contributors switch with `nvm install 26.14.0` and `nvm use 26.14.0`.

## [0.2.1] - 2026-12-08

The package is the same as 0.2.0, which never reached npm: its release workflow failed before anything was published. Upgrade from 0.1.0 directly to 0.2.1 and follow the migration notes of 0.2.0.

### Fixed

- Release workflow: `npm stage publish` gets the tarball as an explicit path (`./package/…`). npm read `package/…` as a GitHub `user/repo` shorthand and tried to clone it, so 0.2.0 was never staged. A test now checks the publish call.

## [0.2.0] - 2026-12-08

### Added

- `PnSegmented`: an option can name its language (`lang`), which is set as the `lang` attribute of the option, e.g. “Deutsch” and “English” in a language switch.
- `PnSheetOffline` (`<p pnActions pnSheetOffline>`): the offline line of a sheet with `wifi-off` and the reason above the buttons (class `pn-sheet-offline`).
- `PnTextField`: `prefix` and `suffix` put a short text such as the currency sign into the field (class `pn-field-affix`); screen readers hear it once, as part of the description.

### Fixed

- `PnSheetComponent`, `PnDialogComponent`: a presented overlay covers the whole width also with classic scrollbars; the scroll lock hands the reserved scrollbar gutter to the scrim and pads the body by its width, so the page does not move.
- Pane works with a strict Content Security Policy (`style-src 'self'`, no `'unsafe-inline'`, no nonce). Before, the policy blocked the CSS that 27 components brought along and the static style attributes of seven hosts and three templates: cards and fields became inline, empty slots took room, and `pn-icon`, `pn-checkbox`, `pn-chip`, `pn-slider`, `pn-sparkline` and `pn-switch` became boxes in the layout. See [How to use Pane with a strict CSP](docs/how-to/use-with-a-strict-csp.md).

### Changed

- The package implements the Pane specification 3.18.0 (`PANE_SPEC_VERSION`), which adds the three features above to the component docs and `components.css`.
- **BREAKING:** components bring no CSS of their own any more ([ADR 0013](docs/adr/0013-no-runtime-component-styles.md)): no `styles` in the components, no static `style` attribute. Their rules (hosts as blocks, hidden empty slots, icons inside `pn-icon`, the TabBar counter for screen readers) are the new last section of `components.css`, after all other rules of the package as before, and with `:where()` for host elements. Nothing changes in `angular.json` if your app loads `tokens.css` and `components.css` of the package, as the installation asks; if you load a copy of `components.css`, replace it with the one of this version.
  What breaks and how to migrate:
  - `pn-icon`, `pn-checkbox`, `pn-chip`, `pn-slider`, `pn-sparkline`, `pn-switch` and `ul[pn-chart-legend]` no longer have an inline `style` attribute (`display: contents`, the top margin of the legend); neither has the accent row of `pn-appearance-settings` (`--pn-inset`) nor the Select chevron (`pointer-events: none`). Tests that read `element.style` get an empty string: assert `getComputedStyle(element)` instead, with `components.css` loaded.
  - CSS of your app that sets `display` on these hosts used to lose against the inline style and now applies. Check such rules, e.g. `.toolbar > * { display: flex }`.
  - The moved rules used to come after the global CSS of your app; now they come before it, so at equal specificity your rule wins. Raise the specificity of a Pane rule you relied on, or drop your rule.
  - Component tests must load `components.css` (e.g. in a Vitest setup file), or accept that hosts are inline and empty slots take room without it.
  - The rules no longer wait for a component to render, so they also apply to plain `pn-` markup; and in the collapsed sidebar rail, a second `pn-icon` (or switch, chip …) in the header or footer is now hidden like any other second element, as the rail rule of `components.css` intends.

## [0.1.0] - 2026-12-07

### Added

- Repository bootstrap: Apache-2.0 license, NOTICE, line ending and editor settings, pinned Node.js version.
- Claude Code setup: `CLAUDE.md` working agreement, permission rules and format hook, project skills, read-only PR reviewer agent.
- Contributing guide and development documentation.
- Angular 22 workspace with the library `@manni2805/pane` (prefix `pn`), strict TypeScript and template checks, Vitest unit tests.
- `PANE_SPEC_VERSION`: the version of the Pane specification the package implements (3.17.4).
- ESLint (angular-eslint, typescript-eslint) and Prettier.
- Pinning check `pnpm check:pinning` for dependencies, Node and pnpm versions, GitHub Actions, container images and tool checksums.
- Git hooks with lefthook: commitlint (body required) and Prettier/ESLint on staged files.
- GitHub Actions CI (install, pinning, commit messages, lint, test, build) and Dependabot for npm and actions.
- Diagrams as code: D2 0.10.1 with TALA, pinned by checksum and downloaded on demand; shared style in Pane colours with Geist; `pnpm docs:diagrams` and a CI check for stale SVGs; diagrams for context, building blocks, token pipeline and Git Flow.
- Documentation: Diátaxis structure (getting started, how-to guides for theming, accent colour, language, icons and forms), lean arc42 architecture, ADRs 0001–0010, policies for versioning and deprecation, browser support and accessibility, migration guide folder.
- Community files: code of conduct (Contributor Covenant 3.0), security policy, support page, issue forms (bug, feature, component), pull request template with the Definition of Done, CODEOWNERS.
- Checklist of the GitHub repository settings (`docs/github-settings.md`) with the ruleset for `main` and `develop` as JSON.
- Pane specification 3.17.1 imported: `tokens.json`, `tokens.css` and `components.css` shipped under `styles/`, Geist and Geist Mono under `fonts/` (OFL-1.1, `LICENSES/`, `THIRD_PARTY_NOTICES.md`), icon paths (58 icons), `PnI18n` with `PN_TEXTS_DE`/`PN_TEXTS_EN`, and the example components `PnIcon`, `PnSpinner`, `PnButton` and `PnSegmented`.
- Icon and brand SVG files in `assets/`; component docs, brand book, Angular component list, Storybook plan and the specification changelog in `docs/`; token, icon and brand asset reference pages.
- Token generator: `pnpm tokens:build` generates `tokens.css` from `tokens.json`; a golden test and the CI job "Tokens up to date" (`pnpm tokens:check`) keep both in sync.
- Contrast test for the colour tokens: the pairs required by the brand book (`styles/tokens.contrast.json`) are checked in light and dark against WCAG 2.2.
- Storybook 10.6 as the living reference: toolbar for theme, accent, chart colours, density, language and reduced motion, viewports 320–1440 px, a11y addon, foundation stories for colours, typography, scales and icons.
- Visual and accessibility tests: Playwright checks every story with axe in light and dark and compares screenshots (light/dark, `de`/`en`, 390/1440 px, all accents) in the pinned Playwright container – locally with `pnpm test:visual`, in CI as "Visual and accessibility tests".
- `PnIcon`: unit tests for size, stroke, decorative and labelled use, filled icons and app icons from `PN_ICONS`; stories under Components › Icon.
- `PnSpinner`: unit tests for the status role, size, built-in name in `de`/`en` (also after a language switch) and a label of its own; stories under Components › Spinner.
- `PnButton`: unit tests for the five variants and their `pn-` classes, sizes, `block`, icon and custom icon slot, `type`, disabled and loading; stories under Components › Button.
- `PnSegmented`: unit tests for the radio group markup and ARIA, roving tab order, `model()`, arrow keys and the `ControlValueAccessor`; stories under Components › Segmented.
- `PnSegmented`: the `accent-tint` thumb glides to the selected option; pressing and sliding along the group selects on release; Home and End select the first and last option.
- `PnIconButton` (with counter) and `PnIconGroup`; `PnTexts` contains the built-in texts of all Pane components in German and English.
- `PnBadge`: small status label with five tones; success, warning and danger bring their icon.
- `PnAmount`: large money amount with quieter cents; the decimal separator follows the language or `decimal`.
- `PnStat` and `PnStatGroup`: key-figure card with label, value, change and hint, and the row whose tiles grow with their value and wrap.
- `PnProgressBar` and `PnProgressRing`: progress for a known share, indeterminate without `value`; the ring also as a half ring with content in the centre.
- `PnGlass`, `PnCard`, `PnList`, `PnListRow`: surfaces and grouped rows; a row with a click listener or `chevron` is a native button.
- `PnEmptyState`, `PnBanner`, `PnSkeleton`: empty, notice and loading states.
- `PnAvatar`, `PnAvatarGroup`: image or initials, and the overlapping group with “and n more”.
- `PnSwitch`, `PnCheckbox`, `PnRadioGroup`, `PnChip`, `PnStepper`, `PnSlider`, `PnRating`: choice controls with `model()` and `ControlValueAccessor`.
- `PnFieldGroup`, `PnTextField`, `PnTextArea`, `PnSelect`, `PnDateField`, `PnSearchField`: text and picker fields with label, hint and error, `model()` and `ControlValueAccessor`.
- `PnSheet`, `PnDialog`, `PnToast` services with their components, `PnMenu`, `PnToaster` and `PnTooltip`: overlays with focus trap, Escape, scroll lock and return of the focus.
- `PnSparkline`, `PnBarChart`, `PnLineChart`, `PnShareBar`: charts with keyboard readout, a table for screen readers and number formats of the language.
- `PnNavBar`, `PnTabBar`, `PnSidebar`, `PnSplitView`, `PnTabs`, `PnBreadcrumb`, `PnPagination`, `PnActionBar`: navigation for phones and desktop.
- `PnAccordion`, `PnTable`, `PnCalendar`, `PnTimeline`, `PnPageDots`, `PnArtwork`, `PnMediaTile`, `PnCarousel`: data and media components.
- `PnMultiSelect`: field for several values with a checkbox panel, Reset, `summary` and form control support.
- `PnAppShell`: frame of an app that shows one navigation as a Sidebar from 840 px and as a TabBar below.
- `PnAppearanceSettings` and `PnPaletteSwitch`: accent colour and softer chart colours as settings, optionally stored.
- Release to npm ([ADR-0012](docs/adr/0012-publish-to-npm.md)): the workflow `release.yml` checks, builds and packs every published GitHub release and publishes the tarball through trusted publishing after the owner's approval; `pnpm release:verify vX.Y.Z` checks tag, versions, changelog and package metadata; a how-to guide describes the release, including the first release by hand.
- Package metadata for npm: public access, `exports` for `./styles/*` and `./fonts/*` (CSS imports such as `@manni2805/pane/styles/tokens.css`), CSS kept as a side effect, keywords, homepage and issue links, and a README with installation, styles and a first example.

### Changed

- `PnIcon`: `name` is typed `IconName | (string & {})`, so editors suggest the built-in names while app icons from `PN_ICONS` still work.
- `PnIcon`: an unknown `name` now warns once per name in development mode; it still draws nothing.
- `PnButton`: `icon` is typed `IconName | (string & {})` like `PnIcon.name`.
- `PnButton`: while loading, the spinner is hidden from assistive technology, so the label stays the name of the button; `aria-busy` tells the state.
- Security policy: the 14-day first answer is a goal, the steps after a report are listed, and low-severity issues outside the published package may be fixed in the open; a how-to guide describes handling a report with a security advisory and a temporary private fork.
- Pane specification 3.17.4 (`PANE_SPEC_VERSION`): `components.css` and the component pages describe the disabled Segmented (3.17.2) and the disabled IconButton (3.17.3); the muted cents of `Amount` keep 4.5:1 (3.17.4).

### Fixed

- `PnButton`: while loading, a custom `pnIcon` svg is replaced by the spinner like the built-in icon; before, both were shown.
- `PnSegmented`: while nothing is selected, the first option is in the tab order; before, no option could be reached with Tab.
- `PnSegmented`: the form control becomes touched when focus leaves the group, not when an option is selected.
- `PnSegmented`: selecting the option that is already selected no longer marks the form dirty; `null` from a form reset selects nothing.
- `PnSegmented`: labels are wrapped in `pn-seg-label`, so `components.css` cuts long labels with “…”.
- `PnSegmented`: a disabled form control fades the whole group (`pn-seg-disabled`, 40 % opacity) and sets `aria-disabled`; before, it looked enabled. The rule is new in `components.css`.
- `pnpm storybook` starts again: the dev server needs a `browserTarget`.
- Pinning check: it checks `overrides` in `pnpm-workspace.yaml` and reports `pnpm.overrides` in `package.json`, which pnpm 12 ignores.
- `PnSegmented`: the lifted thumb stays under the finger while pressing and sliding; it was drawn too far to the right. It is also measured again when only the options change their size, for example when the web font arrives.
- `PnSegmented`: arrow keys with Alt, Ctrl or Meta stay with the browser, for example Alt+Left to go back.
- `tokens.json`: the `usage` texts of `title-3`, `radius-sm` and `layer-dialog` are translated from German to English.
- Visual and accessibility tests: the axe checks no longer fail now and then with "Axe is already running"; the a11y addon of Storybook does not run axe next to the suite.
- Visual tests: screenshots are compared with a colour threshold of 0.05 and at most 100 differing pixels, so faint changes such as a disabled state no longer pass on wide pages.

### Security

- Development dependencies: overrides in `pnpm-workspace.yaml` lift `webpack-dev-middleware` to 7.4.6 (GHSA-g84c-rxfj-3j2c), `minimatch` to 11.0.10 (GHSA-c859-jr93-m5j4, GHSA-3924-r96c-gp9w), `http-proxy-middleware` to 4.2.2 (GHSA-hvp5-3mrg-q5hg) and `terser` to 5.51.4 (GHSA-6jpm-p5cq-9q44); the lockfile lifts `cross-spawn` to 7.1.2 (Dependabot). The published package is not affected.

[Unreleased]: https://github.com/manni2805/pane/compare/v0.4.0...develop
[0.4.0]: https://github.com/manni2805/pane/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/manni2805/pane/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/manni2805/pane/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/manni2805/pane/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/manni2805/pane/releases/tag/v0.1.0
