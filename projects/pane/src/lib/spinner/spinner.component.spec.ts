import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnSpinner } from './spinner.component';

@Component({
  imports: [PnSpinner],
  template: `<pn-spinner [size]="size()" [label]="label()" />`,
})
class Host {
  readonly size = signal<number | string>(24);
  readonly label = signal<string | undefined>(undefined);
}

function render(lang: 'de' | 'en' = 'en') {
  TestBed.inject(PnI18n).setLang(lang);
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = () => fixture.nativeElement.querySelector('pn-spinner') as HTMLElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { fixture, host, update };
}

@Component({ imports: [PnSpinner], template: '<pn-spinner />' })
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class BareHost {}

describe('PnSpinner', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  afterEach(() => (document.documentElement.lang = ''));

  it('renders the pn-spinner class that components.css styles and animates', () => {
    const { host } = render();
    expect(host().classList).toContain('pn-spinner');
    expect(host().querySelector('svg')).not.toBeNull();
  });

  it('is a status region so that screen readers announce it', () => {
    const { host } = render();
    expect(host().getAttribute('role')).toBe('status');
  });

  it('hides the drawing itself from assistive technology', () => {
    const { host } = render();
    expect(host().querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('is 24 px by default', () => {
    const fixture = TestBed.createComponent(BareHost);
    fixture.detectChanges();
    const spinner = fixture.nativeElement.querySelector('pn-spinner') as HTMLElement;
    expect(spinner.style.width).toBe('24px');
    expect(spinner.style.height).toBe('24px');
  });

  it('takes a size, also as attribute string', () => {
    const { host, update } = render();
    update((h) => h.size.set('40'));
    expect(host().style.width).toBe('40px');
    expect(host().style.height).toBe('40px');
  });

  it('is named “Loading” in English by default', () => {
    expect(render('en').host().getAttribute('aria-label')).toBe('Loading');
  });

  it('is named “Lädt” in German by default', () => {
    expect(render('de').host().getAttribute('aria-label')).toBe('Lädt');
  });

  it('takes the language from <html lang> when the app has not switched it', () => {
    document.documentElement.lang = 'de-AT';
    const fixture = TestBed.createComponent(BareHost);
    fixture.detectChanges();
    const spinner = fixture.nativeElement.querySelector('pn-spinner') as HTMLElement;
    expect(spinner.getAttribute('aria-label')).toBe('Lädt');
  });

  it('follows a language switch at runtime', () => {
    const { host, fixture } = render('en');
    TestBed.inject(PnI18n).setLang('de');
    fixture.detectChanges();
    expect(host().getAttribute('aria-label')).toBe('Lädt');
  });

  it('uses the given label instead of the built-in text', () => {
    const { host, update } = render('de');
    update((h) => h.label.set('Konten werden geladen'));
    expect(host().getAttribute('aria-label')).toBe('Konten werden geladen');
  });
});
