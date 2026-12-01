# How to switch between light and dark

Pane has a light and a dark theme, selected with `data-theme` on `<html>`. Without the attribute Pane is light.

## Fixed theme

```html
<html lang="en" data-theme="dark">
```

## Follow the system setting

Pane's CSS has no `prefers-color-scheme` rule, so the app sets the attribute and keeps it in sync:

```ts
import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly media = matchMedia('(prefers-color-scheme: dark)');

  followSystem(): void {
    const apply = () => this.root.setAttribute('data-theme', this.media.matches ? 'dark' : 'light');
    apply();
    this.media.addEventListener('change', apply);
  }
}
```

## Rules

- Do not override tokens or colours in the app – the themes are part of the system (brand book, "Colour").
- Test your screens in both themes; Storybook has a theme switch in the toolbar.
