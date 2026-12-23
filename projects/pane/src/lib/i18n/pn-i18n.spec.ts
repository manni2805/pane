import { TestBed } from '@angular/core/testing';
import { PN_TEXTS, PN_TEXTS_DE, PN_TEXTS_EN, PnI18n } from './pn-i18n';

describe('built-in texts', () => {
  const initialLang = document.documentElement.lang;
  afterEach(() => (document.documentElement.lang = initialLang));

  it('has no empty text and the same keys in both languages', () => {
    expect(Object.keys(PN_TEXTS_DE).sort()).toEqual(Object.keys(PN_TEXTS_EN).sort());
    for (const texts of [PN_TEXTS_DE, PN_TEXTS_EN]) {
      for (const [key, value] of Object.entries(texts)) {
        const text =
          typeof value === 'function' ? (value as (...a: number[]) => string)(2, 3, 4) : value;
        expect(text, key).not.toHaveLength(0);
        expect(String(text), key).not.toContain('undefined');
      }
    }
  });

  it('names the seven weekdays from Monday to Sunday', () => {
    for (const texts of [PN_TEXTS_DE, PN_TEXTS_EN]) {
      expect(texts.weekdays).toHaveLength(7);
      expect(texts.weekdaysShort).toHaveLength(7);
    }
    expect(PN_TEXTS_DE.weekdays[0]).toBe('Montag');
    expect(PN_TEXTS_EN.weekdaysShort[6]).toBe('Sun');
  });

  it('builds counted texts', () => {
    expect(PN_TEXTS_DE.newCount(3)).toBe('3 neu');
    expect(PN_TEXTS_EN.newCount(3)).toBe('3 new');
    expect(PN_TEXTS_DE.pageOf(2, 9)).toBe('Seite 2 von 9');
    expect(PN_TEXTS_EN.pageOf(2, 9)).toBe('Page 2 of 9');
    expect(PN_TEXTS_DE.slideOf(1, 4)).toBe('Folie 1 von 4');
    expect(PN_TEXTS_EN.itemOf(1, 4)).toBe('1 of 4');
    expect(PN_TEXTS_DE.stars(1)).toBe('1 Stern');
    expect(PN_TEXTS_EN.stars(2)).toBe('2 stars');
    expect(PN_TEXTS_DE.ratingOf('4,5', 5)).toBe('4,5 von 5 Sternen');
    expect(PN_TEXTS_EN.ratingOf('4.5', 5)).toBe('4.5 of 5 stars');
    expect(PN_TEXTS_DE.selectedCount(2)).toBe('2 ausgewählt');
    expect(PN_TEXTS_DE.movedTo('Ziele', 2, 5)).toBe('Ziele, Position 2 von 5');
    expect(PN_TEXTS_EN.movedTo('Goals', 2, 5)).toBe('Goals, position 2 of 5');
  });

  it('switches the texts with the language and takes overrides', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PN_TEXTS, useValue: { en: { ...PN_TEXTS_EN, close: 'Done' } } }],
    });
    const i18n = TestBed.inject(PnI18n);
    i18n.setLang('de');
    expect(i18n.texts().search).toBe('Suchen');
    i18n.setLang('en');
    expect(i18n.texts().search).toBe('Search');
    expect(i18n.texts().close).toBe('Done');
  });
});
