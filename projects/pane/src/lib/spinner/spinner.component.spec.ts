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

describe('PnSpinner', () => {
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

  it('is 24 px by default and takes a size, also as attribute string', () => {
    const { host, update } = render();
    expect(host().style.width).toBe('24px');
    expect(host().style.height).toBe('24px');
    update((h) => h.size.set('40'));
    expect(host().style.width).toBe('40px');
    expect(host().style.height).toBe('40px');
  });

  it('is named “Loading” in English and “Lädt” in German by default', () => {
    expect(render('en').host().getAttribute('aria-label')).toBe('Loading');
    TestBed.resetTestingModule();
    expect(render('de').host().getAttribute('aria-label')).toBe('Lädt');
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
