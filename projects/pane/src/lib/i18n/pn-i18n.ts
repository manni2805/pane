import { DOCUMENT } from '@angular/common';
import { Injectable, InjectionToken, computed, inject, signal } from '@angular/core';

/** Built-in texts of Pane components (Pane ≥ 3.17.0 switches them with `<html lang>`). */
export interface PnTexts {
  loading: string;
  close: string;
  cancel: string;
  back: string;
  reset: string;
  moreActions: string;
  /** AvatarGroup: “and 3 more” */
  andMore: (n: number) => string;
  more: string;
  less: string;
  search: string;
  all: string;
  mainNavigation: string;
  path: string;
  noEntries: string;
  pages: string;
  previousPage: string;
  nextPage: string;
  page: (n: number) => string;
  pageOf: (n: number, count: number) => string;
  itemOf: (n: number, count: number) => string;
  newCount: (n: number | string) => string;
  selectedCount: (n: number) => string;
  rating: string;
  stars: (n: number) => string;
  ratingOf: (value: string, max: number) => string;
  weekdays: readonly string[];
  weekdaysShort: readonly string[];
  today: string;
  selected: string;
  withEntry: string;
  previousMonth: string;
  nextMonth: string;
  noValue: string;
  total: string;
  other: string;
  noData: string;
  chartKeysVertical: string;
  chartKeysHorizontal: string;
  done: string;
  current: string;
  upcoming: string;
  carousel: string;
  slides: string;
  slide: string;
  slideOf: (n: number, count: number) => string;
  previousSlide: string;
  nextSlide: string;
  accentColour: string;
  accentPetrol: string;
  accentBlue: string;
  accentViolet: string;
  accentBerry: string;
  softerChartColours: string;
  lowerContrast: string;
  /** SectionHeader: the visible text of “Show all” */
  showAll: string;
  /** SectionHeader: the screen-reader label of “Show all”, starting with the visible text */
  showAllOf: (what: string) => string;
  /** SortableList: the name of the handle and of its menu */
  moveItem: (what: string) => string;
  moveUp: string;
  moveDown: string;
  moveToTop: string;
  moveToBottom: string;
  /** SortableList: announced after a move, “Goals, position 2 of 5” */
  movedTo: (what: string, n: number, count: number) => string;
}

export type PnLang = 'de' | 'en';

export const PN_TEXTS_DE: PnTexts = {
  loading: 'Lädt',
  close: 'Schließen',
  cancel: 'Abbrechen',
  back: 'Zurück',
  reset: 'Zurücksetzen',
  moreActions: 'Weitere Aktionen',
  andMore: (n) => `und ${n} weitere`,
  more: 'Mehr',
  less: 'Weniger',
  search: 'Suchen',
  all: 'Alle',
  mainNavigation: 'Hauptnavigation',
  path: 'Pfad',
  noEntries: 'Keine Einträge',
  pages: 'Seiten',
  previousPage: 'Vorherige Seite',
  nextPage: 'Nächste Seite',
  page: (n) => `Seite ${n}`,
  pageOf: (n, count) => `Seite ${n} von ${count}`,
  itemOf: (n, count) => `${n} von ${count}`,
  newCount: (n) => `${n} neu`,
  selectedCount: (n) => `${n} ausgewählt`,
  rating: 'Bewertung',
  stars: (n) => `${n} ${n === 1 ? 'Stern' : 'Sterne'}`,
  ratingOf: (value, max) => `${value} von ${max} Sternen`,
  weekdays: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'],
  weekdaysShort: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  today: 'heute',
  selected: 'ausgewählt',
  withEntry: 'mit Eintrag',
  previousMonth: 'Vorheriger Monat',
  nextMonth: 'Nächster Monat',
  noValue: 'kein Wert',
  total: 'Gesamt',
  other: 'Sonstige',
  noData: 'Keine Daten',
  chartKeysVertical: 'Einzelne Werte: Pfeiltasten auf und ab',
  chartKeysHorizontal: 'Einzelne Werte: Pfeiltasten links und rechts',
  done: 'Erledigt',
  current: 'Aktuell',
  upcoming: 'Ausstehend',
  carousel: 'Karussell',
  slides: 'Folien',
  slide: 'Folie',
  slideOf: (n, count) => `Folie ${n} von ${count}`,
  previousSlide: 'Vorherige Folie',
  nextSlide: 'Nächste Folie',
  accentColour: 'Akzentfarbe',
  accentPetrol: 'Petrol',
  accentBlue: 'Blau',
  accentViolet: 'Violett',
  accentBerry: 'Beere',
  softerChartColours: 'Weichere Diagramme',
  lowerContrast: 'Schwächerer Kontrast',
  showAll: 'Alle anzeigen',
  showAllOf: (what) => `Alle anzeigen: ${what}`,
  moveItem: (what) => `${what} verschieben`,
  moveUp: 'Nach oben verschieben',
  moveDown: 'Nach unten verschieben',
  moveToTop: 'An den Anfang verschieben',
  moveToBottom: 'Ans Ende verschieben',
  movedTo: (what, n, count) => `${what}, Position ${n} von ${count}`,
};

export const PN_TEXTS_EN: PnTexts = {
  loading: 'Loading',
  close: 'Close',
  cancel: 'Cancel',
  back: 'Back',
  reset: 'Reset',
  moreActions: 'More actions',
  andMore: (n) => `and ${n} more`,
  more: 'More',
  less: 'Less',
  search: 'Search',
  all: 'All',
  mainNavigation: 'Main navigation',
  path: 'Path',
  noEntries: 'No entries',
  pages: 'Pages',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  page: (n) => `Page ${n}`,
  pageOf: (n, count) => `Page ${n} of ${count}`,
  itemOf: (n, count) => `${n} of ${count}`,
  newCount: (n) => `${n} new`,
  selectedCount: (n) => `${n} selected`,
  rating: 'Rating',
  stars: (n) => `${n} ${n === 1 ? 'star' : 'stars'}`,
  ratingOf: (value, max) => `${value} of ${max} stars`,
  weekdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  today: 'today',
  selected: 'selected',
  withEntry: 'with entry',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  noValue: 'no value',
  total: 'Total',
  other: 'Other',
  noData: 'No data',
  chartKeysVertical: 'Single values: up and down arrow keys',
  chartKeysHorizontal: 'Single values: left and right arrow keys',
  done: 'Done',
  current: 'Current',
  upcoming: 'Pending',
  carousel: 'Carousel',
  slides: 'Slides',
  slide: 'Slide',
  slideOf: (n, count) => `Slide ${n} of ${count}`,
  previousSlide: 'Previous slide',
  nextSlide: 'Next slide',
  accentColour: 'Accent colour',
  accentPetrol: 'Teal',
  accentBlue: 'Blue',
  accentViolet: 'Violet',
  accentBerry: 'Berry',
  softerChartColours: 'Softer chart colours',
  lowerContrast: 'Lower contrast',
  showAll: 'Show all',
  showAllOf: (what) => `Show all ${what}`,
  moveItem: (what) => `Move ${what}`,
  moveUp: 'Move up',
  moveDown: 'Move down',
  moveToTop: 'Move to the top',
  moveToBottom: 'Move to the bottom',
  movedTo: (what, n, count) => `${what}, position ${n} of ${count}`,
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
