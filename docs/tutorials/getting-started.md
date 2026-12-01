# Getting started

In this tutorial you add Pane to an Angular 22 app and show a first button with an icon, in German and English.

> Pane is in pre-release (`0.x`) and not yet published to npm. Until then, build it locally (`pnpm build`) and install `dist/pane` into your app. The components named here arrive step by step; see the [changelog](../../CHANGELOG.md).

## 1. Install

```sh
pnpm add @manni2805/pane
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

`tokens.css` defines the CSS variables (light and dark) and loads the Geist fonts that ship with the package.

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
