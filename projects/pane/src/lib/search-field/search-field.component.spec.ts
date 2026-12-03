import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnSearchField } from './search-field.component';

@Component({
  imports: [PnSearchField],
  template: `<pn-search-field
      [glass]="glass()"
      [placeholder]="placeholder()"
      [disabled]="disabled()"
      [(value)]="value"
    />
    <pn-search-field
      id="q"
      name="q"
      placeholder="Bookings"
      aria-label="Search bookings"
      autocomplete="off"
      enterkeyhint="search"
      maxlength="40"
      readonly
    />`,
})
class Host {
  readonly glass = signal(false);
  readonly placeholder = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  readonly value = signal('rent');
}

@Component({
  imports: [PnSearchField, ReactiveFormsModule],
  template: `<pn-search-field [formControl]="control" />`,
})
class FormHost {
  readonly control = new FormControl<string | null>('food');
}

async function setup<T>(type: new () => T) {
  TestBed.inject(PnI18n).setLang('en');
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector('input')!;
  return { fixture, el, input, box: input.parentElement!, host: fixture.componentInstance };
}

describe('PnSearchField', () => {
  const initialLang = document.documentElement.lang;
  afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.lang = initialLang;
  });

  it('is a search input with a magnifier inside a clickable pill', async () => {
    const { input, box } = await setup(Host);
    expect(input.type).toBe('search');
    expect(box.tagName).toBe('LABEL');
    expect((box as HTMLLabelElement).control).toBe(input);
    expect(Array.from(box.classList)).toEqual(['pn-field', 'pn-field-search']);
    expect(box.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.search);
    expect(box.querySelector('svg')?.getAttribute('width')).toBe('18');
  });

  it('becomes glass over content', async () => {
    const { fixture, box, host } = await setup(Host);
    host.glass.set(true);
    await fixture.whenStable();
    expect(box.classList).toContain('pn-field-glass');
  });

  it('is named by its placeholder, with a built-in text in de and en', async () => {
    const { fixture, input, host } = await setup(Host);
    const texts = () => [input.placeholder, input.getAttribute('aria-label')];
    expect(texts()).toEqual(['Search', 'Search']);
    TestBed.inject(PnI18n).setLang('de');
    await fixture.whenStable();
    expect(texts()).toEqual(['Suchen', 'Suchen']);
    host.placeholder.set('Buchungen suchen');
    await fixture.whenStable();
    expect(texts()).toEqual(['Buchungen suchen', 'Buchungen suchen']);
  });

  it('passes the native attributes on; aria-label wins over the placeholder', async () => {
    const { el } = await setup(Host);
    const input = el.querySelectorAll('input')[1]!;
    expect([input.id, input.name, input.placeholder]).toEqual(['q', 'q', 'Bookings']);
    expect(input.getAttribute('aria-label')).toBe('Search bookings');
    expect(input.getAttribute('autocomplete')).toBe('off');
    expect(input.getAttribute('enterkeyhint')).toBe('search');
    expect([input.maxLength, input.readOnly]).toEqual([40, true]);
    expect(document.querySelectorAll('#q')).toHaveLength(1);
  });

  it('binds in both directions and can be cleared', async () => {
    const { fixture, input, host } = await setup(Host);
    expect(input.value).toBe('rent');
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.value()).toBe('');
    host.value.set('gas');
    await fixture.whenStable();
    expect(input.value).toBe('gas');
    host.disabled.set(true);
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });

  it('is a form control: value, touched on blur, disabled, reset to null', async () => {
    const { fixture, input, host } = await setup(FormHost);
    expect(input.value).toBe('food');
    input.value = 'fuel';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.control.value).toBe('fuel');
    expect(host.control.touched).toBe(false);
    input.dispatchEvent(new FocusEvent('blur'));
    expect(host.control.touched).toBe(true);
    host.control.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
    host.control.reset();
    await fixture.whenStable();
    expect(input.value).toBe('');
  });
});
