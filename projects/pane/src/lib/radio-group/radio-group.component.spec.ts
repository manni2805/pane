import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { PnRadioGroup, type PnRadioOption } from './radio-group.component';

const OPTIONS: PnRadioOption[] = [
  { value: 'standard', label: 'Standard delivery' },
  { value: 'express', label: 'Express delivery' },
  { value: 'pickup', label: 'Pick up', disabled: true },
];

@Component({
  imports: [PnRadioGroup],
  template: `<pn-radio-group
      [options]="options"
      [(value)]="value"
      label="Delivery"
      [disabled]="disabled()"
    />
    <pn-radio-group [options]="options" label="Return" />
    <pn-radio-group [options]="options" label="Named" name="delivery" />`,
})
class ModelHost {
  readonly options = OPTIONS;
  readonly value = signal<string | undefined>('standard');
  readonly disabled = signal(false);
}

@Component({
  imports: [PnRadioGroup, ReactiveFormsModule],
  template: `<pn-radio-group [options]="options" [formControl]="control" label="Delivery" />`,
})
class FormHost {
  readonly options = OPTIONS;
  readonly control = new FormControl<string | null>('express');
}

@Component({
  imports: [PnRadioGroup, ReactiveFormsModule],
  template: `<form [formGroup]="form">
    <pn-radio-group [options]="options" formControlName="field" label="Delivery" />
    <button type="reset">Reset</button>
  </form>`,
})
class ResetHost {
  readonly options = OPTIONS;
  readonly form = new FormGroup({ field: new FormControl('express', { nonNullable: true }) });
}

function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const groups = Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('pn-radio-group'),
  );
  const group = groups[0]!;
  const radios = (i = 0) => Array.from(groups[i]!.querySelectorAll('input'));
  const rows = () => Array.from(group.querySelectorAll('label'));
  const checked = () => radios().map((r) => r.checked);
  return { fixture, group, radios, rows, checked, host: fixture.componentInstance };
}

describe('PnRadioGroup', () => {
  afterEach(() => (document.body.innerHTML = ''));

  describe('markup and ARIA', () => {
    it('is a labelled radio group with one row per option', () => {
      const { group, rows } = setup(ModelHost);
      expect(group.classList).toContain('pn-radio-group');
      expect(group.getAttribute('role')).toBe('radiogroup');
      expect(group.getAttribute('aria-label')).toBe('Delivery');
      expect(rows().map((r) => r.textContent?.trim())).toEqual([
        'Standard delivery',
        'Express delivery',
        'Pick up',
      ]);
      for (const row of rows()) {
        expect(row.classList).toContain('pn-check');
        expect(Array.from(row.children).map((c) => c.className)).toEqual([
          'pn-check-input',
          'pn-radio-box',
          'pn-check-label',
        ]);
        expect(row.querySelector('.pn-radio-box')?.getAttribute('aria-hidden')).toBe('true');
      }
    });

    it('uses native radios that share one name, so that the browser moves with the arrow keys', () => {
      const { radios } = setup(ModelHost);
      expect(radios().map((r) => r.type)).toEqual(['radio', 'radio', 'radio']);
      expect(radios().map((r) => r.value)).toEqual(['standard', 'express', 'pickup']);
      const names = new Set(radios().map((r) => r.name));
      expect(names.size).toBe(1);
      expect([...names][0]).not.toBe('');
    });

    it('gives every group a name of its own unless the app sets one', () => {
      const { radios } = setup(ModelHost);
      expect(radios(1)[0]?.name).not.toBe(radios(0)[0]?.name);
      expect(radios(2).map((r) => r.name)).toEqual(['delivery', 'delivery', 'delivery']);
    });

    it('selects nothing without a value', () => {
      const { radios } = setup(ModelHost);
      expect(radios(1).map((r) => r.checked)).toEqual([false, false, false]);
    });
  });

  describe('selection', () => {
    it('selects the clicked row and writes back through [(value)]', async () => {
      const { rows, checked, host, fixture } = setup(ModelHost);
      expect(checked()).toEqual([true, false, false]);
      rows()[1]?.click();
      await fixture.whenStable();
      expect(host.value()).toBe('express');
      expect(checked()).toEqual([false, true, false]);
    });

    it('follows a value set from outside, also back to nothing', async () => {
      const { checked, host, fixture } = setup(ModelHost);
      host.value.set('express');
      await fixture.whenStable();
      expect(checked()).toEqual([false, true, false]);
      host.value.set(undefined);
      await fixture.whenStable();
      expect(checked()).toEqual([false, false, false]);
    });
  });

  describe('disabled', () => {
    it('dims and locks a single option', () => {
      const { rows, radios, host, group } = setup(ModelHost);
      expect(radios().map((r) => r.disabled)).toEqual([false, false, true]);
      expect(rows().map((r) => r.classList.contains('pn-check-disabled'))).toEqual([
        false,
        false,
        true,
      ]);
      rows()[2]?.click();
      expect(host.value()).toBe('standard');
      expect(group.hasAttribute('aria-disabled')).toBe(false);
    });

    it('dims and locks every option of a disabled group', async () => {
      const { rows, radios, group, host, fixture } = setup(ModelHost);
      host.disabled.set(true);
      await fixture.whenStable();
      expect(radios().map((r) => r.disabled)).toEqual([true, true, true]);
      expect(rows().map((r) => r.classList.contains('pn-check-disabled'))).toEqual([
        true,
        true,
        true,
      ]);
      expect(group.getAttribute('aria-disabled')).toBe('true');
    });
  });

  describe('ControlValueAccessor', () => {
    it('shows the value of the control and does not mark it dirty', async () => {
      const { checked, host, fixture } = setup(FormHost);
      expect(checked()).toEqual([false, true, false]);
      host.control.setValue('standard');
      await fixture.whenStable();
      expect(checked()).toEqual([true, false, false]);
      expect(host.control.dirty).toBe(false);
    });

    it('writes a selection into the control', () => {
      const { rows, host } = setup(FormHost);
      rows()[0]?.click();
      expect(host.control.value).toBe('standard');
      expect(host.control.dirty).toBe(true);
    });

    it('shows the old value when the app takes a change back at once', async () => {
      const { rows, checked, host, fixture } = setup(FormHost);
      host.control.valueChanges.subscribe((v) => {
        if (v === 'standard') host.control.setValue('express');
      });
      rows()[0]?.click();
      await fixture.whenStable();
      expect(checked()).toEqual([false, true, false]);
    });

    it('is touched when focus leaves the group, not when it moves inside', () => {
      const { radios, host } = setup(FormHost);
      radios()[1]?.focus();
      radios()[0]?.focus();
      expect(host.control.touched).toBe(false);
      radios()[0]?.blur();
      expect(host.control.touched).toBe(true);
    });

    it('selects nothing after a reset to null', async () => {
      const { checked, host, fixture } = setup(FormHost);
      host.control.reset();
      await fixture.whenStable();
      expect(checked()).toEqual([false, false, false]);
    });

    it('follows the disabled state of the control', async () => {
      const { radios, host, fixture } = setup(FormHost);
      host.control.disable();
      await fixture.whenStable();
      expect(radios().map((r) => r.disabled)).toEqual([true, true, true]);
      host.control.enable();
      await fixture.whenStable();
      expect(radios().map((r) => r.disabled)).toEqual([false, false, true]);
    });

    it('keeps the initial value when a reset button resets an unchanged form', async () => {
      const { checked, host, fixture } = setup(ResetHost);
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>('button[type=reset]')
        ?.click();
      await fixture.whenStable();
      expect(host.form.value.field).toBe('express');
      expect(checked()).toEqual([false, true, false]);
    });

    it('goes back to the initial value when a reset button resets a changed form', async () => {
      const { rows, checked, host, fixture } = setup(ResetHost);
      rows()[0]?.click();
      await fixture.whenStable();
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>('button[type=reset]')
        ?.click();
      await fixture.whenStable();
      expect(host.form.value.field).toBe('express');
      expect(checked()).toEqual([false, true, false]);
    });
  });
});
