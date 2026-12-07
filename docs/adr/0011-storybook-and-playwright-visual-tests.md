# 0011 – Storybook with webpack, visual and axe tests with our own Playwright suite

- Status: accepted
- Date: 2026-12-02
- Deciders: the owner (@manni2805)

## Context and problem statement

The Storybook plan of the specification asks for a living reference of every component, a toolbar for theme, accent, chart colours, density, language and reduced motion, axe on every story and a screenshot comparison in CI (light/dark × `de`/`en` × 390/1440 px). Storybook 10.6 offers two Angular frameworks and several ways to test stories. Which do we use, and where do the screenshots come from?

## Considered options

1. `@storybook/angular` (webpack, stable) with our own Playwright suite against the static build
2. `@storybook/angular-vite` with the Vitest addon (browser mode) for axe and screenshots
3. `@storybook/angular` with `@storybook/test-runner`

## Decision outcome

Chosen option: "`@storybook/angular` with our own Playwright suite", because it is the stable framework for Angular 18–22, while the Vite framework is still a preview and the Vitest addon only works with it. The test runner adds a Jest stack next to Vitest. A small Playwright suite (`e2e/storybook.spec.ts`) reads `storybook-static/index.json`, runs axe (`@axe-core/playwright`, WCAG 2.2 AA tags) in light and dark and takes the screenshots of the plan for every story.

Screenshots depend on fonts and rendering. They are only taken in the pinned image `mcr.microsoft.com/playwright` (version of `@playwright/test`, pinned by digest): locally through Docker (`pnpm test:visual`) and in the CI job "Visual and accessibility tests". The image is pinned once, in `ci.yml`; `tools/visual.mjs` reads it from there and checks that its version matches `@playwright/test`.

### Consequences

- Good: stable Storybook, one test runner per concern (Vitest for units, Playwright for the browser), identical screenshots locally and in CI.
- Good: the Storybook build needs `@angular-devkit/build-angular` (webpack) only as a development dependency; the library build stays on `@angular/build:library`.
- Bad: two bundlers in the workspace (esbuild for the library, webpack for Storybook); stories are compiled separately (`projects/pane/.storybook/tsconfig.json`).
- Bad: new reference screenshots need Docker locally, or are taken from the CI artifact.
- Revisit when `@storybook/angular-vite` is stable.
