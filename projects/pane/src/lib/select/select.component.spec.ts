import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnSelect, type PnSelectOption } from './select.component';

const COUNTRIES: PnSelectOption[] = [
  { value: 'at', label: 'Austria' },
  { value: 'de', label: 'Germany' },
  { value: 'ch', label: 'Switzerland', disabled: true },
];

@Component({
  imports: [PnSelect],
  template: `<pn-select
    id="country"
    name="country"
    autocomplete="country"
    label="Country"
    [options]="options()"
    [placeholder]="placeholder()"
    [hint]="hint()"
    [error]="error()"
    [icon]="icon()"
    [disabled]="disabled()"
    required
    [(value)]="value"
  />`,
})
class Host {
  readonly options = signal(COUNTRIES);
  readonly placeholder = signal<string | undefined>('Choose country');
  readonly hint = signal<string | undefined>(undefined);
  readonly error = signal<string | undefined>(undefined);
  readonly icon = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  readonly value = signal<string | undefined>(undefined);
}

@Component({
  imports: [PnSelect, ReactiveFormsModule],
  template: `<pn-select [formControl]="control" [options]="options" label="Country" />`,
})
class FormHost {
  readonly options = COUNTRIES;
  readonly control = new FormControl<string | null>('de');
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const select = el.querySelector('select')!;
  const shown = () => select.selectedOptions[0]?.textContent?.trim();
  const choose = async (value: string) => {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
  };
  return { fixture, el, select, shown, choose, host: fixture.componentInstance };
}

describe('PnSelect', () => {
  afterEach(() => (document.body.innerHTML = ''));

  describe('markup and ARIA', () => {
    it('is a labelled native select with a chevron in pn-field pn-field-select', async () => {
      const { el, select } = await setup(Host);
      expect(el.querySelector('label')?.control).toBe(select);
      expect([select.id, select.name, select.required]).toEqual(['country', 'country', true]);
      expect(select.getAttribute('autocomplete')).toBe('country');
      const box = select.parentElement!;
      expect(Array.from(box.classList)).toEqual(['pn-field', 'pn-field-select']);
      const paths = Array.from(box.querySelectorAll('path')).map((p) => p.getAttribute('d'));
      expect(paths).toEqual([PN_ICON_PATHS['chevron-down']]);
      expect(box.lastElementChild?.querySelector('svg')?.getAttribute('width')).toBe('18');
      // A click on the chevron reaches the select (components.css; pointer-events is inherited by the svg)
      expect(getComputedStyle(box.lastElementChild!).pointerEvents).toBe('none');
      expect(document.querySelectorAll('#country')).toHaveLength(1);
    });

    it('lists the options and disables single ones', async () => {
      const { select } = await setup(Host);
      const options = Array.from(select.options).slice(1);
      expect(options.map((o) => [o.value, o.textContent?.trim(), o.disabled])).toEqual([
        ['at', 'Austria', false],
        ['de', 'Germany', false],
        ['ch', 'Switzerland', true],
      ]);
    });

    it('shows a leading icon before the select', async () => {
      const { fixture, select, host } = await setup(Host);
      host.icon.set('wallet');
      await fixture.whenStable();
      expect(select.parentElement?.querySelector('path')?.getAttribute('d')).toBe(
        PN_ICON_PATHS.wallet,
      );
    });

    it('shows the hint, and the error in its place', async () => {
      const { fixture, select, host } = await setup(Host);
      const line = () => document.getElementById(select.getAttribute('aria-describedby') ?? '');
      expect(line()).toBeNull();
      host.hint.set('Where you live');
      await fixture.whenStable();
      expect(line()?.textContent?.trim()).toBe('Where you live');
      host.error.set('Choose a country.');
      await fixture.whenStable();
      expect(line()?.textContent?.trim()).toBe('Choose a country.');
      expect(select.getAttribute('aria-invalid')).toBe('true');
      expect(select.parentElement?.classList).toContain('pn-field-error');
    });
  });

  describe('selection', () => {
    it('starts with the placeholder, which cannot be chosen', async () => {
      const { select, shown } = await setup(Host);
      expect(shown()).toBe('Choose country');
      expect(select.options[0]?.disabled).toBe(true);
      expect(select.options[0]?.hidden).toBe(true);
      expect(select.value).toBe('');
      expect(select.classList).toContain('pn-placeholder');
    });

    it('returns to the placeholder, not to the first option, when the surrounding form is reset', async () => {
      const { fixture, el, select, shown, host } = await setup(Host);
      const form = document.createElement('form');
      document.body.appendChild(form).appendChild(el);
      form.reset();
      await fixture.whenStable();
      expect(select.form).toBe(form);
      expect(host.value()).toBeUndefined();
      expect(shown()).toBe('Choose country');
    });

    it('keeps the choice when a placeholder is added later', async () => {
      const { fixture, shown, host } = await setup(Host);
      host.placeholder.set(undefined);
      host.value.set('de');
      await fixture.whenStable();
      host.placeholder.set('Choose country');
      await fixture.whenStable();
      expect(shown()).toBe('Germany');
    });

    it('writes the choice back and drops the placeholder colour', async () => {
      const { select, choose, host } = await setup(Host);
      await choose('de');
      expect(host.value()).toBe('de');
      expect(select.classList).not.toContain('pn-placeholder');
    });

    it('follows a value set from outside, also back to nothing', async () => {
      const { fixture, shown, host } = await setup(Host);
      host.value.set('at');
      await fixture.whenStable();
      expect(shown()).toBe('Austria');
      host.value.set(undefined);
      await fixture.whenStable();
      expect(shown()).toBe('Choose country');
    });

    it('shows the value as soon as its option arrives', async () => {
      const { fixture, shown, select, host } = await setup(Host);
      host.options.set([]);
      host.value.set('fr');
      await fixture.whenStable();
      expect(shown()).toBe('Choose country');
      expect(select.classList).toContain('pn-placeholder');
      host.options.set([...COUNTRIES, { value: 'fr', label: 'France' }]);
      await fixture.whenStable();
      expect(shown()).toBe('France');
      expect(select.classList).not.toContain('pn-placeholder');
    });

    it('keeps the selection when the options are reordered', async () => {
      const { fixture, shown, host } = await setup(Host);
      host.value.set('at');
      await fixture.whenStable();
      host.options.set([...COUNTRIES].reverse());
      await fixture.whenStable();
      expect(shown()).toBe('Austria');
    });

    it('does not pretend that the first option is chosen without placeholder and value', async () => {
      const { fixture, select, choose, host } = await setup(Host);
      host.placeholder.set(undefined);
      await fixture.whenStable();
      expect(select.options).toHaveLength(3);
      expect(select.selectedIndex).toBe(-1);
      await choose('at');
      expect(host.value()).toBe('at');
    });

    it('is disabled through the input', async () => {
      const { fixture, select, host } = await setup(Host);
      host.disabled.set(true);
      await fixture.whenStable();
      expect(select.disabled).toBe(true);
    });
  });

  describe('forms', () => {
    it('reads and writes the control', async () => {
      const { fixture, shown, choose, host } = await setup(FormHost);
      expect(shown()).toBe('Germany');
      await choose('at');
      expect(host.control.value).toBe('at');
      expect(host.control.dirty).toBe(true);
      host.control.setValue('de');
      await fixture.whenStable();
      expect(shown()).toBe('Germany');
    });

    it('becomes touched on blur and follows the disabled state', async () => {
      const { fixture, select, choose, host } = await setup(FormHost);
      await choose('at');
      expect(host.control.touched).toBe(false);
      select.dispatchEvent(new FocusEvent('blur'));
      expect(host.control.touched).toBe(true);
      host.control.disable();
      await fixture.whenStable();
      expect(select.disabled).toBe(true);
    });

    it('shows the old option again when the form takes the choice back', async () => {
      const { shown, choose, host } = await setup(FormHost);
      host.control.valueChanges.subscribe((v) => {
        if (v === 'at') host.control.setValue('de');
      });
      await choose('at');
      expect(host.control.value).toBe('de');
      expect(shown()).toBe('Germany');
    });

    it('selects nothing after a reset to null', async () => {
      const { fixture, select, host } = await setup(FormHost);
      expect(select.options).toHaveLength(3);
      host.control.reset();
      await fixture.whenStable();
      expect(select.selectedIndex).toBe(-1);
      expect(host.control.value).toBeNull();
    });
  });
});
