# Storybook for Pane (Angular)

As of 30 Nov 2026 · proposal for the `pane` repo. Storybook is the living reference of the Angular components; the design-system artifact “Pane” remains the source for rules, tokens and the brand book.

## Goal

- Every component once with all variants, light and dark, in the four accents, in both languages, on phone (390 px) and desktop (1440 px).
- Same look as the React prototype: the Angular components produce the same markup with the same `pn-` classes and load `components.css` unchanged.
- Visual comparison in CI, so that a change to Pane does not shift the look unnoticed.

## Structure

| Area | Content |
|---|---|
| `Foundations/` | Tokens (colours per theme and accent, typography, spacing, radii, layers), glass materials, icons (all 58 with names) |
| `Components/` | one story file per component, in the order of stage 1 in `angular-components.md` |
| `Patterns/` | header with IconGroup, sheet with `actions`, form with FieldGroup, offline banner and disabled sheet footer, empty state, number formats DE/EN |
| `Pages/` | (later) rebuilds of individual FinTrack pages with demo data, checked against the screen catalogue |

## Toolbar

- Theme (System/Light/Dark → `data-theme` on `<html>`), accent (`data-accent`), chart colours (`data-palette=soft`), density (`data-density`), **language** (`de` / `en` → `PnI18n.setLang()` and `<html lang>`).
- Viewports: 320, 390, 900, 1440 px.
- `prefers-reduced-motion` as a toggle, because Pane has springs and swipe animations.
- a11y addon (axe) in every story; violations break CI.

## Visual comparison

- Playwright opens every story (`/iframe.html?id=…`) in the combinations light/dark × 390/1440 × de/en and compares with stored images (`toHaveScreenshot`, threshold 0.1 %).
- The first reference images come from the first approved version, not from the React prototype (font smoothing and rounding differ slightly).
- Behaviour that needs a real browser runs on stories too (`e2e/sheet-focus`, `button-wrap`, `code-field` and `sortable-list.spec.ts`); stories made only for that carry the tag `skip-visual`.
- Once, for approval: render the same stories with the React bundle (`pane/bundle.js` is self-contained) and show them next to the Angular version.

## Order

1. Foundations (tokens, icons) and stage 1 of the component list.
2. Patterns.
3. Stage 2 of the components when an app needs them.

## Versions

According to npm on 30 Nov 2026: Angular 22.3, Storybook 10.6, Playwright 1.65. Check again before setting up.
