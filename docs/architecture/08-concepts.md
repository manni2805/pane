# 8 Cross-cutting concepts

## Theming

- Themes: light and dark through `data-theme` on `<html>`; without the attribute Pane is light. Following the system setting is the app's job (`matchMedia`), because the CSS has no `prefers-color-scheme` rule.
- Accents: petrol (default, no attribute), blue, violet, berry through `data-accent`, chosen only by the user (`AppearanceSettings`). Each accent has `accent`, `on-accent`, `accent-soft`, `accent-tint` in both themes. Apps never override tokens or bring their own accent.
- Optional: `data-palette="soft"` for soft chart colours (below 3:1 by design, never the default), `data-density`, `data-reduce-motion`.
- Components use CSS variables only – never hard-coded colours, sizes or radii.
- Glass materials (`glass-thin`, `glass-regular`, `glass-thick`) restrict which text colours may sit on them (brand book, "Glass").

## Content Security Policy

- Pane works with `style-src 'self'` without `'unsafe-inline'` and without a nonce ([how-to](../how-to/use-with-a-strict-csp.md), [ADR-0013](../adr/0013-no-runtime-component-styles.md)).
- All CSS is in `tokens.css` and `components.css`. A component declares no `styles` or `styleUrl` and no static `style` attribute or host style; dynamic values go through `[style.…]` bindings or `element.style`, which use the CSSOM.
- `tools/component-styles.spec.mjs` checks the sources; `e2e/csp.spec.ts` opens every component story under the policy.

## Internationalisation

- `PnI18n` holds the language (`de` | `en`) as a signal and mirrors it to `<html lang>`.
- Built-in texts live in `PN_TEXTS_DE` and `PN_TEXTS_EN`; apps override single texts with `PN_TEXTS`.
- Formats: `de-DE` (`1.234,56 €`) and `en-GB` (`€1,234.56`); the euro stays the euro.
- Apps keep their own texts in their own translation files; Pane ships no translation library.

## Accessibility

- Target: WCAG 2.2 level AA ([policy](../policies/accessibility.md)).
- Native elements first; ARIA patterns (radio group, tabs, dialog, menu) where no native element fits.
- Visible focus ring: 2px `focus`, 2px offset, ≥3:1 on every surface.
- Focus is never hidden: a presented `Sheet` measures its sticky buttons and scrolls the focused control above them (`scroll-padding`).
- Touch targets at least `size-touch` (44px).
- Text contrast ≥4.5:1 (`ink`, `ink-muted`, `ink-subtle` on `bg`, `surface`, `surface-2`), control borders ≥3:1 – tested on the tokens.
- `prefers-reduced-motion` and `data-reduce-motion`: crossfades only.
- Icons without a label are decorative (`aria-hidden`); with a label they are images with a name.

## States

| State | Rule |
|---|---|
| Disabled | Native `disabled` where possible, otherwise `aria-disabled`; no interaction, not focus-trapped. |
| Loading | `aria-busy="true"`, spinner with the built-in `loading` text; actions are blocked while loading. |
| Empty | `EmptyState` with a short title and an optional action. |
| Error | Message next to the field, linked with `aria-describedby`; colour is never the only signal. `CodeField` also announces an error that appears while it has the focus (`PnFieldAlert` in `internal/field`). |
| Offline | Banner with the `wifi-off` icon; sheet footers disable actions that need the network. |

## Testing

- Behaviour: Vitest unit tests written first ([ADR-0005](../adr/0005-vitest-as-unit-test-runner.md)).
- Appearance: Storybook stories, visual regression tests and axe checks in the pinned Playwright image.
- Layout and input that jsdom cannot show (focus above the buttons of a sheet, wrapping labels, the caret while typing, dragging a row): Playwright tests on stories in the same image, `e2e/*.spec.ts`.
- Content Security Policy: every component story under `style-src 'self'` in the same image.
- Tokens: generation and contrast are tested.
