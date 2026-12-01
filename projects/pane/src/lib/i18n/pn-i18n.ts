import { DOCUMENT } from '@angular/common';
import { Injectable, InjectionToken, computed, inject, signal } from '@angular/core';

/** Built-in texts of Pane components (Pane ≥ 3.17.0 switches them with `<html lang>`). */
export interface PnTexts {
  loading: string;
  close: string;
  back: string;
  reset: string;
  moreActions: string;
  /** AvatarGroup: “and 3 more” */
  andMore: (n: number) => string;
}

export type PnLang = 'de' | 'en';

export const PN_TEXTS_DE: PnTexts = {
  loading: 'Lädt',
  close: 'Schließen',
  back: 'Zurück',
  reset: 'Zurücksetzen',
  moreActions: 'Weitere Aktionen',
  andMore: (n) => `und ${n} weitere`,
};

export const PN_TEXTS_EN: PnTexts = {
  loading: 'Loading',
  close: 'Close',
  back: 'Back',
  reset: 'Reset',
  moreActions: 'More actions',
  andMore: (n) => `and ${n} more`,
};

/** Optional override per language, e.g. `{ provide: PN_TEXTS, useValue: { en: { ...PN_TEXTS_EN, close: 'Done' } } }`. */
export const PN_TEXTS = new InjectionToken<Partial<Record<PnLang, PnTexts>>>('PN_TEXTS', {
  factory: () => ({}),
});

/**
 * Language of Pane components. Starts from `<html lang>`; the app calls `setLang()` when the user switches.
 * `setLang()` also sets `<html lang>`, which Pane’s CSS and number formatting (`Amount`) rely on.
 */
@Injectable({ providedIn: 'root' })
export class PnI18n {
  private readonly doc = inject(DOCUMENT);
  private readonly overrides = inject(PN_TEXTS);
  readonly lang = signal<PnLang>(
    this.doc.documentElement.lang?.toLowerCase().startsWith('de') ? 'de' : 'en',
  );
  readonly locale = computed(() => (this.lang() === 'de' ? 'de-DE' : 'en-GB'));
  readonly texts = computed<PnTexts>(
    () => this.overrides[this.lang()] ?? (this.lang() === 'de' ? PN_TEXTS_DE : PN_TEXTS_EN),
  );

  setLang(lang: PnLang): void {
    this.doc.documentElement.lang = lang;
    this.lang.set(lang);
  }
}
