# 0005 – Vitest through the Angular builder as unit test runner

- Status: accepted
- Date: 2026-12-01
- Deciders: the owner (@manni2805)

## Context and problem statement

Components are developed test-first. Which unit test runner do we use with Angular 22?

## Considered options

1. Karma with Jasmine (still supported, no longer the default)
2. Jest with a community preset
3. Vitest through `@angular/build:unit-test`, the Angular 22 default

## Decision outcome

Chosen option: "Vitest through `@angular/build:unit-test`", because it is the default of new Angular 22 projects, uses the same build pipeline as the library, runs in jsdom without a browser and can switch to a real browser (`@vitest/browser-playwright`) for single suites later.

- Library tests: `pnpm test:lib` (`ng test pane --watch=false`), environment jsdom.
- The Node scripts in `tools/` are tested with plain Vitest (`vitest.tools.config.mjs`, `pnpm test:tools`).
- Appearance is not unit-tested: Storybook stories plus Playwright screenshot and axe tests serve acceptance.

### Consequences

- Good: one runner for library and tooling; fast feedback.
- Good: follows the Angular default, so documentation and migrations apply.
- Bad: jsdom has no layout; focus and keyboard behaviour that depends on layout needs browser tests or Storybook checks.
