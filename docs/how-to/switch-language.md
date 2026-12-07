# How to switch the language

Pane's built-in texts (close, back, loading, reset, more actions, "and 3 more" …) and its number and date formats exist in German (`de`) and English (`en`).

## Switch at runtime

```ts
import { inject } from '@angular/core';
import { PnI18n } from '@manni2805/pane';

export class SettingsPage {
  private readonly i18n = inject(PnI18n);

  changeLanguage(lang: 'de' | 'en'): void {
    this.i18n.setLang(lang); // also sets <html lang>
  }
}
```

`PnI18n` exposes `lang()`, `locale()` (`de-DE` or `en-GB`) and `texts()` as signals.

## Offer a language switch

Show every language in its own spelling and set `lang` on its option, so that screen readers pronounce it correctly:

```ts
import { Component, inject } from '@angular/core';
import { PnI18n, PnSegmented, type PnSegmentedOption } from '@manni2805/pane';

@Component({
  imports: [PnSegmented],
  template: `<pn-segmented
    label="Language"
    [options]="languages"
    [value]="i18n.lang()"
    (valueChange)="i18n.setLang($event === 'en' ? 'en' : 'de')"
  />`,
})
export class LanguageSwitch {
  protected readonly i18n = inject(PnI18n);
  protected readonly languages: PnSegmentedOption[] = [
    { value: 'de', label: 'Deutsch', lang: 'de' },
    { value: 'en', label: 'English', lang: 'en' },
  ];
}
```

The brand book wants the switch in the settings and before sign-in.

## Override single texts

```ts
import { PN_TEXTS, PN_TEXTS_EN } from '@manni2805/pane';

providers: [{ provide: PN_TEXTS, useValue: { en: { ...PN_TEXTS_EN, close: 'Done' } } }];
```

## Rules

- Keep your app's own texts in your app's translation files; Pane ships no translation library.
- Never translate user content (names, notes, categories the user typed).
- German formats: `1.234,56 €`, `62 %`; English (British): `€1,234.56`, `62%`.
