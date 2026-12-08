# 5 Building block view

![Building blocks of Pane](../diagrams/building-blocks.svg)

Source: [`docs/diagrams/building-blocks.d2`](../diagrams/building-blocks.d2)

## Level 1

| Block | Responsibility | Location |
|---|---|---|
| **Tokens** | Colours (light/dark, four accents, soft chart colours), type scale, spacing, radii, sizes, layers as CSS variables. `tokens.json` is the source; `tokens.css` is generated ([token pipeline](../diagrams/token-pipeline.svg)). | `projects/pane/styles/` |
| **Styles** | `components.css`: the `pn-` classes of every component, taken unchanged from the specification, and in its last section the rules for the host elements and slots of the Angular components ([ADR-0013](../adr/0013-no-runtime-component-styles.md)). Components bring no CSS of their own. | `projects/pane/styles/` |
| **Components** | Standalone Angular components and attribute components (`pn-…`, `[pn…]`), signal inputs, `model()` and `ControlValueAccessor` for form controls. | `projects/pane/src/lib/<name>/` |
| **i18n** | `PnI18n` (current language, locale, texts), `PN_TEXTS` for overrides. | `projects/pane/src/lib/i18n/` |
| **Icons** | Paths of the 58 Pane icons and the `IconName` type; `PN_ICONS` adds app icons. SVG files for design tools in `assets/icons/`. | `projects/pane/src/icons/` |
| **Fonts** | Geist and Geist Mono variable fonts (OFL). | `projects/pane/fonts/` |

Dependencies point downwards only: components use i18n, icons and styles; styles use tokens; nothing depends on components.

## Public API

Everything an app may use is exported from `projects/pane/src/public-api.ts`. Anything not exported there is internal and may change in any release.
