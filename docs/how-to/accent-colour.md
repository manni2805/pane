# How to let users choose an accent colour

Pane has four accents: petrol (default), blue, violet and berry. **Only the user chooses the accent** – the app never switches it by itself and never brings its own accent colour.

## Offer the choice

Place the `AppearanceSettings` component in your settings screen. It sets `data-accent="blue" | "violet" | "berry"` on `<html>` (for petrol the attribute is absent) and, if you pass a storage key, remembers the choice.

The accent changes `accent`, `on-accent`, `accent-soft`, `accent-tint` and the focus ring together; status colours, text and surfaces stay.

## Restore the choice on start

If you manage the state yourself, set the attribute before the first render, for example in `index.html` or an app initializer:

```ts
const accent = localStorage.getItem('pane-accent');
if (accent && accent !== 'petrol') document.documentElement.setAttribute('data-accent', accent);
```

## Rules

- One accent at a time on a screen.
- `accent` is for the primary action, active states, links, progress and focus – at most one primary action per screen.
- Text on `accent` is always `on-accent`.

See the component doc `docs/reference/components/AppearanceSettings.md` for all options.
