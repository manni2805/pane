# @manni2805/pane

Pane is the design system of a collection of self-hostable, open-source everyday apps, packaged as an Angular library. It contains:

- design tokens;
- global styles;
- 58 icons;
- built-in texts in German and English;
- accessible standalone components, from buttons, fields and dialogs to charts, tables and an app shell.

> **Status:** pre-release (`0.x`). The API can still change between minor versions: pin the exact version and read the [changelog](https://github.com/manni2805/pane/blob/main/CHANGELOG.md) before you update. The package implements the Pane specification 3.19.0 (`PANE_SPEC_VERSION`).

## Requirements

Angular 22 (`@angular/core`, `@angular/common`, `@angular/forms`), zoneless or with zone.js.

## Install

```sh
pnpm add --save-exact @manni2805/pane
```

## Add the styles

In `angular.json`, add the global styles of the package before your own:

```json
"styles": [
  "node_modules/@manni2805/pane/styles/tokens.css",
  "node_modules/@manni2805/pane/styles/components.css",
  "src/styles.css"
]
```

`tokens.css` defines the colours for light and dark and loads the bundled Geist fonts. The same files can be imported as `@manni2805/pane/styles/tokens.css` and `@manni2805/pane/styles/components.css`. The tokens are also available as `@manni2805/pane/styles/tokens.json` for design tools.

## Use a component

```ts
import { Component } from '@angular/core';
import { PnButton } from '@manni2805/pane';

@Component({
  selector: 'app-root',
  imports: [PnButton],
  template: `<button pnButton icon="plus">Add entry</button>`,
})
export class App {}
```

Every component also has an entry point of its own, named after it in kebab-case: `@manni2805/pane/button`, `@manni2805/pane/list-row`, `@manni2805/pane/core` (i18n, icon paths, shared types). Both import styles load only the components a chunk of your app uses. Entry points below `@manni2805/pane/internal/` are not API.

Set the language with `<html lang="de">` or `PnI18n.setLang('en')`. Set the theme with `data-theme="dark"` on `<html>`.

## Documentation

- [Getting started](https://github.com/manni2805/pane/blob/main/docs/tutorials/getting-started.md)
- [How-to guides](https://github.com/manni2805/pane/tree/main/docs/how-to): theming, accent colour, language, icons, forms
- [Component reference](https://github.com/manni2805/pane/tree/main/docs/reference/components)
- [Security policy](https://github.com/manni2805/pane/blob/main/SECURITY.md)

## License

Apache License 2.0, see `LICENSE` and `NOTICE`. The bundled Geist and Geist Mono fonts are licensed under the SIL Open Font License 1.1 (`LICENSES/OFL-1.1.txt`).
