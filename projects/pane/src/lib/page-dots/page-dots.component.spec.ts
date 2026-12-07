import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnPageDots } from './page-dots.component';

@Component({
  imports: [PnPageDots],
  template: `<pn-page-dots
    class="app-own"
    [count]="count()"
    [current]="current()"
    [glass]="glass()"
    [label]="label()"
  />`,
})
class Host {
  readonly count = signal(4);
  readonly current = signal(1);
  readonly glass = signal(false);
  readonly label = signal<string | undefined>(undefined);
}

@Component({
  imports: [PnPageDots],
  template: `<pn-page-dots count="3" current="2" glass [label]="label" />`,
})
class StaticHost {
  readonly label = 'Step 3 of 3';
}

function render() {
  TestBed.inject(PnI18n).setLang('en');
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el = (fixture.nativeElement as HTMLElement).querySelector('pn-page-dots') as HTMLElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  const active = () =>
    Array.from(el.querySelectorAll('.pn-dot')).map((d) => d.classList.contains('pn-dot-on'));
  return { el, update, active };
}

describe('PnPageDots', () => {
  const initialLang = document.documentElement.lang;
  afterEach(() => (document.documentElement.lang = initialLang));

  it('draws one dot per page and marks the current one', () => {
    const { el, update, active } = render();
    expect(el.className.split(' ').sort()).toEqual(['app-own', 'pn-dots']);
    expect(active()).toEqual([false, true, false, false]);
    update((h) => {
      h.count.set(3);
      h.current.set(2);
    });
    expect(active()).toEqual([false, false, true]);
  });

  it('is one image that names the position in both languages', () => {
    const { el, update } = render();
    expect(el.getAttribute('role')).toBe('img');
    expect(el.getAttribute('aria-label')).toBe('Page 2 of 4');
    update(() => TestBed.inject(PnI18n).setLang('de'));
    expect(el.getAttribute('aria-label')).toBe('Seite 2 von 4');
    update((h) => h.label.set('Photo 2 of 4'));
    expect(el.getAttribute('aria-label')).toBe('Photo 2 of 4');
  });

  it('lies on thin glass over images only when asked to', () => {
    const { el, update } = render();
    update((h) => h.glass.set(true));
    expect(el.className.split(' ').sort()).toEqual([
      'app-own',
      'pn-dots',
      'pn-glass',
      'pn-glass-thin',
    ]);
    update((h) => h.glass.set(false));
    expect(el.classList).not.toContain('pn-glass');
  });

  it('takes plain attributes', () => {
    const fixture = TestBed.createComponent(StaticHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.pn-dot')).toHaveLength(3);
    expect(el.querySelector('.pn-dot:last-child')?.classList).toContain('pn-dot-on');
    expect(el.querySelector('pn-page-dots')?.classList).toContain('pn-glass-thin');
  });
});
