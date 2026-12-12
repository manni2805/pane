import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnTextField } from './text-field.component';

@Component({
  imports: [PnTextField],
  template: `<pn-text-field
      class="app-own"
      [label]="label()"
      [hint]="hint()"
      [error]="error()"
      [icon]="icon()"
      [disabled]="disabled()"
      [(value)]="value"
    />
    <pn-text-field
      id="iban"
      name="iban"
      type="tel"
      placeholder="DE00"
      autocomplete="off"
      inputmode="numeric"
      enterkeyhint="next"
      pattern="[A-Z]+"
      minlength="2"
      maxlength="22"
      aria-label="IBAN"
      required
      readonly
      ><svg pnIcon class="custom"></svg
    ></pn-text-field>
    <pn-text-field type="number" min="1" max="9" step="2" label="Count" />`,
})
class Host {
  readonly label = signal<string | undefined>('Name');
  readonly hint = signal<string | undefined>(undefined);
  readonly error = signal<string | undefined>(undefined);
  readonly icon = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  readonly value = signal('Flat');
}

@Component({
  imports: [PnTextField, ReactiveFormsModule],
  template: `<pn-text-field [formControl]="control" label="Name" />`,
})
class FormHost {
  readonly control = new FormControl<string | null>('Rent', { validators: Validators.required });
}

@Component({
  imports: [PnTextField, FormsModule],
  template: `<form><pn-text-field name="name" [(ngModel)]="name" required label="Name" /></form>`,
})
class TemplateFormHost {
  readonly name = signal('Car');
}

@Component({
  imports: [PnTextField],
  template: `<pn-text-field
    label="Amount"
    inputmode="decimal"
    [prefix]="prefix()"
    [suffix]="suffix()"
    [hint]="hint()"
  />`,
})
class AffixHost {
  readonly prefix = signal<string | undefined>(undefined);
  readonly suffix = signal<string | undefined>('€');
  readonly hint = signal<string | undefined>('Balance afterwards: €1,080.00');
}

@Component({
  imports: [PnTextField],
  template: `<pn-text-field
      label="Password"
      type="password"
      [prefix]="prefix()"
      [hint]="hint()"
      [error]="error()"
      [describedBy]="describedBy()"
    />
    <ul id="rules">
      <li>At least 12 characters</li>
    </ul>
    <p id="tip">Use a passphrase.</p>`,
})
class DescribedHost {
  readonly prefix = signal<string | undefined>(undefined);
  readonly hint = signal<string | undefined>(undefined);
  readonly error = signal<string | undefined>(undefined);
  readonly describedBy = signal<string | undefined>('rules');
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const fields = Array.from(el.querySelectorAll<HTMLElement>('pn-text-field'));
  const field = fields[0]!;
  const input = field.querySelector('input')!;
  const typeText = async (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
  };
  return { fixture, fields, field, input, typeText, host: fixture.componentInstance };
}

describe('PnTextField', () => {
  afterEach(() => (document.body.innerHTML = ''));

  describe('markup and ARIA', () => {
    it('connects the visible label with the input inside pn-field', async () => {
      const { field, input } = await setup(Host);
      const label = field.querySelector('label')!;
      expect(label.className).toBe('pn-field-label');
      expect(label.textContent).toBe('Name');
      expect(label.control).toBe(input);
      expect(input.parentElement?.className).toBe('pn-field');
      expect(field.classList).toContain('app-own');
    });

    it('renders no label, hint, icon or attribute that was not asked for', async () => {
      const { fixture, field, input, host } = await setup(Host);
      host.label.set(undefined);
      await fixture.whenStable();
      expect(input.parentElement?.className).toBe('pn-field');
      expect(field.querySelector('label, .pn-field-hint, svg, .pn-field-affix')).toBeNull();
      for (const a of ['aria-invalid', 'aria-describedby', 'aria-label', 'type', 'name']) {
        expect(input.hasAttribute(a), a).toBe(false);
      }
    });

    it('describes the input with the hint and replaces it with the error', async () => {
      const { fixture, field, input, host } = await setup(Host);
      const line = () => document.getElementById(input.getAttribute('aria-describedby') ?? '');
      host.hint.set('As on the card');
      await fixture.whenStable();
      expect(line()?.className).toBe('pn-field-hint');
      expect(line()?.textContent?.trim()).toBe('As on the card');
      expect(line()?.querySelector('svg')).toBeNull();
      host.error.set('Enter a name.');
      await fixture.whenStable();
      expect(line()?.textContent?.trim()).toBe('Enter a name.');
      expect(line()?.classList).toContain('pn-field-hint-error');
      expect(line()?.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.alert);
      expect(line()?.querySelector('svg')?.getAttribute('width')).toBe('14');
      expect(field.querySelectorAll('.pn-field-hint')).toHaveLength(1);
      expect(field.querySelector('.pn-field')?.classList).toContain('pn-field-error');
      expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('shows a decorative 18 px icon before the input, or a custom svg', async () => {
      const { fixture, fields, input, host } = await setup(Host);
      host.icon.set('wallet');
      await fixture.whenStable();
      const svg = input.parentElement!.querySelector('svg')!;
      expect(svg.getAttribute('width')).toBe('18');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.compareDocumentPosition(input)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
      expect(fields[1]?.querySelector('.pn-field svg.custom')).not.toBeNull();
    });

    it('shows a suffix after the input, e.g. the euro sign of a German amount', async () => {
      const { field, input } = await setup(AffixHost);
      const affixes = Array.from(
        field.querySelectorAll<HTMLElement>('.pn-field > .pn-field-affix'),
      );
      expect(affixes.map((a) => a.textContent?.trim())).toEqual(['€']);
      expect(input.compareDocumentPosition(affixes[0]!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it('shows a prefix before the input, e.g. the euro sign of an English amount', async () => {
      const { fixture, field, input, host } = await setup(AffixHost);
      host.prefix.set('€');
      host.suffix.set(undefined);
      await fixture.whenStable();
      const affixes = Array.from(
        field.querySelectorAll<HTMLElement>('.pn-field > .pn-field-affix'),
      );
      expect(affixes.map((a) => a.textContent?.trim())).toEqual(['€']);
      expect(affixes[0]!.compareDocumentPosition(input)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it('announces prefix and suffix once, as part of the description before the hint', async () => {
      const { fixture, field, input, host } = await setup(AffixHost);
      host.prefix.set('approx.');
      await fixture.whenStable();
      const described = () =>
        (input.getAttribute('aria-describedby') ?? '')
          .split(' ')
          .map((id) => document.getElementById(id));
      // Hidden from reading in sequence, so the screen reader does not read the sign a second time.
      for (const affix of Array.from(field.querySelectorAll('.pn-field-affix'))) {
        expect(affix.getAttribute('aria-hidden')).toBe('true');
      }
      expect(described().map((el) => el?.textContent?.trim())).toEqual([
        'approx.',
        '€',
        'Balance afterwards: €1,080.00',
      ]);
      host.hint.set(undefined);
      await fixture.whenStable();
      expect(described().map((el) => el?.textContent?.trim())).toEqual(['approx.', '€']);
      expect(input.getAttribute('aria-label')).toBeNull();
      expect(field.querySelector('label')?.textContent).toBe('Amount');
    });

    it('is also described by elements of the app, e.g. a checklist of password rules', async () => {
      const { input } = await setup(DescribedHost);
      expect(input.getAttribute('aria-describedby')).toBe('rules');
      expect(document.getElementById('rules')?.textContent).toBe('At least 12 characters');
    });

    it('keeps its own description first and appends the ids of the app in their order', async () => {
      const { fixture, input, host } = await setup(DescribedHost);
      host.prefix.set('~');
      host.hint.set('Not your e-mail password');
      host.describedBy.set('rules tip');
      await fixture.whenStable();
      const described = () =>
        (input.getAttribute('aria-describedby') ?? '')
          .split(' ')
          .map((id) => document.getElementById(id)?.textContent?.trim());
      expect(described()).toEqual([
        '~',
        'Not your e-mail password',
        'At least 12 characters',
        'Use a passphrase.',
      ]);
      host.error.set('Choose a longer password.');
      await fixture.whenStable();
      expect(described()).toEqual([
        '~',
        'Choose a longer password.',
        'At least 12 characters',
        'Use a passphrase.',
      ]);
    });

    it.each([undefined, '', '   '])(
      'adds nothing for the ids %j and tidies the spaces of a list',
      async (ids) => {
        const { fixture, input, host } = await setup(DescribedHost);
        host.describedBy.set(ids);
        await fixture.whenStable();
        expect(input.hasAttribute('aria-describedby')).toBe(false);
        host.describedBy.set('  rules   tip ');
        await fixture.whenStable();
        expect(input.getAttribute('aria-describedby')).toBe('rules tip');
      },
    );

    it('moves the focus into the input when the prefix or suffix is clicked', async () => {
      const { field, input } = await setup(AffixHost);
      field.querySelector<HTMLElement>('.pn-field-affix')!.click();
      expect(document.activeElement).toBe(input);
    });

    it('passes the native attributes on and leaves id and aria-label to the input', async () => {
      const { fields } = await setup(Host);
      const input = fields[1]!.querySelector('input')!;
      const expected = {
        id: 'iban',
        name: 'iban',
        type: 'tel',
        placeholder: 'DE00',
        autocomplete: 'off',
        inputmode: 'numeric',
        enterkeyhint: 'next',
        pattern: '[A-Z]+',
        minlength: '2',
        maxlength: '22',
        'aria-label': 'IBAN',
      };
      for (const [name, value] of Object.entries(expected)) {
        expect(input.getAttribute(name), name).toBe(value);
      }
      expect(input.required).toBe(true);
      expect(input.readOnly).toBe(true);
      expect(document.querySelectorAll('#iban')).toHaveLength(1);
      expect(fields[1]!.hasAttribute('aria-label')).toBe(false);
      const number = fields[2]!.querySelector('input')!;
      expect([number.min, number.max, number.step]).toEqual(['1', '9', '2']);
    });

    it('generates a different id per field', async () => {
      const { fields } = await setup(Host);
      const ids = fields.map((f) => f.querySelector('input')!.id);
      expect(new Set(ids).size).toBe(3);
      expect(ids.every(Boolean)).toBe(true);
    });
  });

  describe('value', () => {
    it('binds in both directions', async () => {
      const { fixture, input, typeText, host } = await setup(Host);
      expect(input.value).toBe('Flat');
      await typeText('House');
      expect(host.value()).toBe('House');
      host.value.set('Boat');
      await fixture.whenStable();
      expect(input.value).toBe('Boat');
    });

    it('does not write a typed value back, which would drop unfinished input', async () => {
      const { fixture, input, typeText, host } = await setup(Host);
      await typeText('12');
      const write = vi.fn();
      // “12e” in a number field: the browser reports '' but still shows the text.
      Object.defineProperty(input, 'value', { configurable: true, get: () => '', set: write });
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
      expect(host.value()).toBe('');
      expect(write).not.toHaveBeenCalled();
    });

    it('can be focused from code', async () => {
      const { fixture, input } = await setup(Host);
      (fixture.debugElement.children[0]!.componentInstance as PnTextField).focus();
      expect(document.activeElement).toBe(input);
    });

    it('is disabled through the input', async () => {
      const { fixture, input, host } = await setup(Host);
      expect(input.disabled).toBe(false);
      host.disabled.set(true);
      await fixture.whenStable();
      expect(input.disabled).toBe(true);
    });
  });

  describe('forms', () => {
    it('reads and writes the control', async () => {
      const { fixture, input, typeText, host } = await setup(FormHost);
      expect(input.value).toBe('Rent');
      expect(host.control.pristine).toBe(true);
      await typeText('Food');
      expect(host.control.value).toBe('Food');
      expect(host.control.dirty).toBe(true);
      host.control.setValue('Gas');
      await fixture.whenStable();
      expect(input.value).toBe('Gas');
    });

    it('becomes touched on blur, not on input', async () => {
      const { input, typeText, host } = await setup(FormHost);
      await typeText('x');
      expect(host.control.touched).toBe(false);
      input.dispatchEvent(new FocusEvent('blur'));
      expect(host.control.touched).toBe(true);
    });

    it('shows an empty field after a reset to null', async () => {
      const { fixture, input, host } = await setup(FormHost);
      host.control.reset();
      await fixture.whenStable();
      expect(input.value).toBe('');
      expect(host.control.value).toBeNull();
    });

    it('clears unfinished input on a reset even if the model is already empty', async () => {
      const { fixture, input, host } = await setup(FormHost);
      host.control.reset();
      await fixture.whenStable();
      input.value = 'left over'; // no input event: the model is still empty
      host.control.reset();
      await fixture.whenStable();
      expect(input.value).toBe('');
    });

    it('follows the disabled state of the control', async () => {
      const { fixture, input, host } = await setup(FormHost);
      host.control.disable();
      await fixture.whenStable();
      expect(input.disabled).toBe(true);
      host.control.enable();
      await fixture.whenStable();
      expect(input.disabled).toBe(false);
    });

    it('works with ngModel', async () => {
      const { input, typeText, host } = await setup(TemplateFormHost);
      expect(input.value).toBe('Car');
      expect(input.name).toBe('name');
      await typeText('Bike');
      expect(host.name()).toBe('Bike');
    });
  });
});
