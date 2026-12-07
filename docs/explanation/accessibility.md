# Accessibility in Pane

Pane aims at **WCAG 2.2 level AA** for every component (see the [accessibility policy](../policies/accessibility.md) for the exact target and checks). Accessibility is designed in at three levels.

## Tokens

The colour tokens are chosen so that the allowed combinations pass by construction: text colours (`ink`, `ink-muted`, `ink-subtle`) reach 4.5:1 on all opaque surfaces in both themes, control borders (`outline`) and the focus ring reach 3:1. A test checks these pairs whenever a token changes. The glass table in the brand book limits which colours may sit on translucent materials.

The only deliberate exception is the soft chart palette, which falls below 3:1. It is never the default, only the user can turn it on, and its "Lower contrast" note stays visible.

## Components

- Native elements where they exist (`<button>`, `<input>`), ARIA patterns where they do not (radio group for `Segmented`, tabs, dialog, menu).
- Keyboard behaviour follows the pattern: one tab stop per group, arrow keys inside, Escape closes.
- A visible focus ring on every focusable element.
- Every control has an accessible name; icons are decorative unless they carry meaning alone.
- States are announced: `aria-checked`, `aria-pressed`, `aria-busy`, `aria-disabled`, `aria-describedby` for errors.
- Touch targets are at least 44px; text scales with `--pn-text-scale`.
- Motion respects `prefers-reduced-motion` and `data-reduce-motion`.

## Process

Tests for keyboard, ARIA and focus are written before the component; axe runs on every Storybook story in CI; every UI pull request includes a conformance check against the brand book.
