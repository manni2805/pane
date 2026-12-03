# How to add your own icons

Pane ships 58 icons. If your app needs more (FinTrack, for example: target, plane, car), add them with the `PN_ICONS` token and use them through `pn-icon` like Pane's own.

## Provide the paths

```ts
import { PN_ICONS } from '@manni2805/pane';

export const appConfig = {
  providers: [
    {
      provide: PN_ICONS,
      multi: true,
      useValue: {
        target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
      },
    },
  ],
};
```

## Use them

```html
<pn-icon name="target" />                <!-- decorative -->
<pn-icon name="target" label="Goal" />   <!-- image with a name -->
```

App icons take precedence over Pane's own when the names collide, so pick names Pane does not use. If a name is neither a Pane icon nor provided, `pn-icon` draws nothing and, in development mode, warns once in the console (`pn-icon: unknown icon "…"`).

## Rules for new icons

- 24px grid, stroke 1.75, round caps and joins, no fill – like Pane's icons.
- If possible take the icon from Lucide with stroke 1.75.
- Do not scale below 16px; give the icon a `label` only if it carries meaning on its own.
