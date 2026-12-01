# 6 Runtime view

## Switching the language

1. The app calls `PnI18n.setLang('en')` when the user changes the language.
2. `PnI18n` sets `<html lang="en">` and its `lang` signal.
3. The computed `texts` and `locale` signals change; components that read them update (OnPush, signals).
4. Number and date formats switch from `de-DE` to `en-GB`. User content is never translated.

On start, `PnI18n` reads `<html lang>`: `de…` means German, everything else English.

## Switching theme or accent

1. Theme: the app sets `data-theme="dark"` or `data-theme="light"` on `<html>`. Without the attribute Pane is light – the CSS has no `prefers-color-scheme` rule, so an app that follows the system watches `matchMedia('(prefers-color-scheme: dark)')` and sets the attribute itself.
2. Accent: only the user chooses it, through `AppearanceSettings`, which sets `data-accent="blue" | "violet" | "berry"` on `<html>` (petrol: no attribute). The app never switches the accent by itself.
3. `tokens.css` and `components.css` select other values for the CSS variables; no component re-renders – the change is pure CSS.
