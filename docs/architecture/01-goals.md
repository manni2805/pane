# 1 Introduction and goals

Pane is the shared design system of a collection of self-hostable, open-source everyday apps. This package brings it to Angular, so that every app – starting with FinTrack – looks and behaves the same, is accessible, and speaks German and English.

## Requirements overview

- Provide the Pane tokens, global styles, icons and the 62 components of the specification 3.17.3 as standalone Angular components with the `pn` prefix.
- Render the same markup and `pn-` classes as the reference implementation, so `components.css` applies unchanged.
- Built-in texts and number/date formats in `de` and `en`, switchable at runtime.
- Port the components in the order FinTrack needs them (`docs/reference/angular-components.md`).

## Quality goals

| Priority | Quality goal | Meaning for Pane |
|---|---|---|
| 1 | **Accessibility** | WCAG 2.2 level AA for every component: contrast, keyboard, focus, ARIA, reduced motion. |
| 2 | **Consistency** | Components follow the brand book and component docs exactly; apps cannot drift apart. |
| 3 | **i18n** | Every built-in text and number format exists in `de` and `en` and follows the page language. |
| 4 | **Bundle size** | Apps only pay for what they import: standalone components, `sideEffects: false`, no runtime dependencies besides Angular. |

## Stakeholders

| Role | Expectation |
|---|---|
| App developers (FinTrack and later apps) | A stable, documented API; upgrades with clear migration notes. |
| People using the apps | Accessible, consistent and localised interfaces. |
| Owner | Control over every change; traceable decisions. |
| Contributors and agents | Clear rules, fast feedback, reproducible tooling. |
