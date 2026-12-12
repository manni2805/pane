---
name: new-component-tdd
description: Build or port a Pane component test-first (red → green → refactor) from its spec in docs/reference/components. Use when adding a new component or new behaviour to an existing one.
argument-hint: '<ComponentName>'
disable-model-invocation: true
---

# New component via TDD: $ARGUMENTS

Follow CLAUDE.md rules 6, 7, 9 and 10. Work on a `feature/<component>-…` branch created from `develop`.

## 1. Read the specification

- `docs/reference/components/$ARGUMENTS.md` – what the consumer provides and the rules of use.
- The `$ARGUMENTS` section in `docs/reference/angular-components.md` – inputs, outputs, slots, helper types.
- The relevant brand book sections in `docs/explanation/brand-book.md` (colour, glass, focus, motion, tone and copy).
- `projects/pane/styles/components.css` – the `pn-` classes the markup must produce. Do not change this file to fit the component.
- Write down the list of behaviours to test before writing code.

## 2. Red – write the tests first

Create `projects/pane/src/lib/<kebab-name>/<kebab-name>.component.spec.ts`. Cover, as far as the spec defines them:

- inputs and their default values, outputs, content slots;
- two-way binding with `model()` and `ControlValueAccessor` for form controls (writeValue, onChange, onTouched, setDisabledState);
- keyboard interaction, ARIA roles and attributes, focus handling and focus ring class;
- disabled and loading states;
- i18n: built-in texts and number/date formats in `de` and `en` via `PnI18n.setLang()`;
- rendered `pn-` classes that `components.css` relies on.

Run `pnpm test` and keep the failing output: it is shown to the owner as evidence of the red phase. Do not commit a red state.

## 3. Green – implement

- Standalone component, `ChangeDetectionStrategy.OnPush`, signal inputs (`input()`, `input.required()`), `output()`, `model()`, `computed()`.
- Selector prefix `pn` (`pn-…` element or `[pn…]` attribute on native elements such as `<button>`), following the existing examples (`PnButton`, `PnSegmented`, `PnIcon`, `PnSpinner`).
- Texts from `PnI18n`, never hard-coded; icons via `PnIcon`.
- Make the folder an entry point (ADR-0014): `index.ts` in the folder exporting the public names, the key `"./<kebab-name>": "./src/lib/<kebab-name>/index.ts"` in `exports` of `projects/pane/package.json`, and `export * from '@manni2805/pane/<kebab-name>';` in `projects/pane/src/public-api.ts`.
- Import other entry points by package specifier (`@manni2805/pane/core`, `@manni2805/pane/icon`, `@manni2805/pane/internal/…`), never by relative path; specs and stories may import relatively.
- Run `pnpm build` and `pnpm check:package` (one module file per entry point).
- Run `pnpm test`, `pnpm lint` and `pnpm build` until green.

## 4. Refactor

Simplify while green. Keep public names identical to the spec – renaming later is a breaking change (`docs/policies/versioning-and-deprecation.md`).

## 5. Stories and acceptance

- `<kebab-name>.stories.ts` under `Components/$ARGUMENTS`: every variant and state from the spec; works with the theme, accent and language toolbar.
- Run `pnpm build-storybook` and `pnpm test:visual` (axe must pass; new screenshots need the owner's approval).

## 6. Docs and changelog

- Update `docs/reference/components/$ARGUMENTS.md` only if the Angular API adds information (usage example); the rules stay as specified.
- Add an `Added` entry to `CHANGELOG.md` → `Unreleased`.
- Run the `pane-conformance` skill and keep the result for the PR.

## 7. Commit

Use the `prepare-commit` skill. Typical scope: the component name in kebab case, e.g. `feat(button): add loading state`.
