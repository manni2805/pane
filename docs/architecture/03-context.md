# 3 Context and scope

![Context of Pane](../diagrams/context.svg)

Source: [`docs/diagrams/context.d2`](../diagrams/context.d2)

## Business context

| Neighbour | Exchange with Pane |
|---|---|
| **Consuming apps** (FinTrack, further apps) | Import components, global styles, tokens, icons and `PnI18n`; set theme and language on `<html>` (the accent is chosen by the user); provide their own texts and app icons. |
| **People using the apps** | Use Pane indirectly through the apps; rely on accessible, localised UI. |
| **Pane specification 3.20.0** | Defines tokens, components, rules and texts; Pane implements it and reports deviations. |
| **Contributors and Claude Code** | Develop Pane through pull requests under the rules in `CLAUDE.md`. |

## Technical context

| Interface | Form |
|---|---|
| npm package `@manni2805/pane` | APF bundle (`fesm2022`), types, global CSS (`tokens.css`, `components.css`), fonts |
| Angular | Peer dependency `>=22.0.0 <23.0.0` (`@angular/core`, `common`, `forms`) |
| DOM attributes on `<html>` | `lang`, `data-theme`, `data-accent`, `data-palette`, `data-density`, `data-reduce-motion` |

Out of scope: app-specific components, data access, translations of app texts, bank logos.
