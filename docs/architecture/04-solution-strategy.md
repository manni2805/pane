# 4 Solution strategy

| Goal | Approach |
|---|---|
| Consistency | Port the reference implementation 1:1: same markup and `pn-` classes, `components.css` unchanged, tokens generated from `tokens.json`. Every UI change is checked against the brand book (`pane-conformance` skill). |
| Accessibility | Native elements first (`<button>`, attribute components like `[pnButton]`), ARIA patterns where needed; tests for keyboard, ARIA and focus written first; axe on every story; contrast pairs of the tokens tested. |
| i18n | One service `PnI18n` with signals; built-in texts `PN_TEXTS_DE` / `PN_TEXTS_EN`, overridable through `PN_TEXTS`; formats via `de-DE` / `en-GB`; `<html lang>` is the shared state. |
| Bundle size | Standalone components, signal inputs, no NgModules, no runtime dependencies; icons as path strings; `sideEffects: false`. |
| Correctness over time | TDD (Vitest), visual regression tests in a pinned Docker image, Storybook as living reference, CI on every PR. |
| Reproducibility | Exact versions, minimum release age, pinned tools and actions ([ADR-0004](../adr/0004-pin-exact-versions.md)). |
| Order of work | Components in the order of their use in FinTrack (`docs/reference/angular-components.md`). |
