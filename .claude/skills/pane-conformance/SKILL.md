---
name: pane-conformance
description: Check UI changes against the Pane brand book and the component docs and produce a conformance report for the PR. Use for every change to components, styles, tokens or stories.
---

# Pane conformance check

Compare the changed UI (`git diff develop...HEAD -- projects/pane`) with the specification. Sources:

- `docs/explanation/brand-book.md` – colour and tokens, glass materials and what may sit on them, typography (Geist, `numeral` with tabular figures), spacing, radii, forms, motion and reduced motion, charts, feedback, desktop, tone and copy, language.
- `docs/reference/components/<Component>.md` – what the consumer provides and the rules of use.
- `docs/reference/angular-components.md` – inputs, outputs, slots.
- `projects/pane/styles/components.css` and `tokens.css` – classes and variables the markup must use.

## Checklist

For every changed component or style, answer each item with ✅, ❌ (with file:line and the rule) or n/a:

1. **API** – inputs, outputs, slots and default values match the docs; names unchanged.
2. **Markup** – produces the `pn-` classes and structure that `components.css` expects; no inline styles that replace tokens.
3. **Tokens** – colours, spacing, radii, sizes and layers only via CSS variables; no hard-coded values.
4. **Text colour and contrast** – `ink` / `ink-muted` / `ink-subtle` used as specified; only allowed colours on glass (table under "Glass"); `accent-tint` carries only `ink` and `accent`.
5. **Focus** – visible 2px `focus` ring with 2px offset; logical tab order; focus is restored after overlays close.
6. **Keyboard and ARIA** – roles, names, states (`aria-pressed`, `aria-checked`, `aria-disabled`, `aria-busy` …) and keyboard behaviour as for the native or ARIA pattern.
7. **States** – disabled, loading, empty and error states as specified; touch target at least `size-touch` (44px).
8. **Motion** – respects `prefers-reduced-motion` and `data-reduce-motion` (crossfades only).
9. **i18n** – built-in texts from `PnI18n` in `de` and `en`; numbers and dates in `de-DE` / `en-GB` format; user content never translated.
10. **Themes and accents** – correct in light and dark and in all four accents (petrol, blue, violet, berry).
11. **Stories and tests** – every variant has a story; axe passes; screenshots reviewed.

## Output

A Markdown section for the PR body:

```
### Pane conformance
Checked against brand book 3.20.0 and docs/reference/components/<X>.md.
| # | Item | Result |
|---|---|---|
| 1 | API | ✅ |
…
Deviations: none / list with justification.
```

Report deviations between the specification and the reference artifact to the owner; the docs in this repository win.
