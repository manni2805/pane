# Getting started

In this tutorial you add Pane to an Angular 22 app and show a first button with an icon, in German and English.

> Pane is in pre-release (`0.x`): the API can still change between minor versions. Pin the exact version and read the [changelog](../../CHANGELOG.md) before you update.

## 1. Install

```sh
pnpm add --save-exact @manni2805/pane
```

Pane needs Angular 22 (`@angular/core`, `@angular/common`, `@angular/forms`).

## 2. Add the global styles and fonts

In `angular.json`, add the styles of the package to your application's `styles`:

```json
"styles": [
  "node_modules/@manni2805/pane/styles/tokens.css",
  "node_modules/@manni2805/pane/styles/components.css",
  "src/styles.css"
]
```

`tokens.css` defines the CSS variables (light and dark) and loads the Geist fonts that ship with the package. `components.css` holds the CSS of every component; the components bring none of their own, so Pane also works with a strict Content Security Policy ([how-to](../how-to/use-with-a-strict-csp.md)).

## 3. Set the language

Pane reads the page language on start. Set it in `index.html`:

```html
<html lang="de">
```

## 4. Show a button

```ts
import { Component } from '@angular/core';
import { PnButton } from '@manni2805/pane';

@Component({
  selector: 'app-root',
  imports: [PnButton],
  template: `
    <button pnButton variant="filled" icon="plus">Add entry</button>
  `,
})
export class App {}
```

Run the app: you see a petrol button with Pane's type and radius.

`PnButton` can also be imported from its own entry point, `@manni2805/pane/button`. Either way your app loads only the Pane components a page uses ([import paths](../reference/angular-components.md#import-paths)).

## 5. Switch to English

```ts
import { inject } from '@angular/core';
import { PnI18n } from '@manni2805/pane';

const i18n = inject(PnI18n);
i18n.setLang('en');
```

Built-in texts (for example "Loading" in a spinner) and number formats switch immediately.

## Next steps

- [Theming](../how-to/theming.md) – light and dark
- [Forms](../how-to/forms.md) – Pane controls in reactive forms
- [Brand book](../explanation/brand-book.md) – the rules behind Pane
