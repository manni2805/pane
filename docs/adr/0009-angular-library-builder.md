# 0009 – Angular library builder instead of ng-packagr

- Status: accepted
- Date: 2026-12-01
- Deciders: the owner (@manni2805)

## Context and problem statement

The library has to be built into the Angular Package Format (APF) for apps to consume. The original setup brief named ng-packagr. In Angular 22, `ng generate library` uses the new builder `@angular/build:library`, and the ng-packagr builder (`@angular/build:ng-packagr`) is marked deprecated in its schema. Which builder do we use?

## Considered options

1. ng-packagr through `@angular/build:ng-packagr` with `ng-package.json`
2. `@angular/build:library`, the Angular 22 default

## Decision outcome

Chosen option: "`@angular/build:library`", because it is the maintained default, comes from the same package as the unit test builder and later app builds, needs no extra dependency and is configured directly in `angular.json`. Staying on a deprecated builder would force a migration in a later Angular major.

Verified with the first build: the output in `dist/pane` is APF (`fesm2022/manni2805-pane.mjs`, types in `types/`, `exports` in `package.json`), `compilationMode: partial` for publishing, and `LICENSE`, `NOTICE` and the package README are copied through `assets`.

### Consequences

- Good: one toolchain; no deprecated builder in a new project.
- Bad: the builder is new; fewer community examples. Storybook builds its own bundle and is checked separately when it is set up.
- Switching back would only change the `build` target in `angular.json` and add `ng-package.json`.
