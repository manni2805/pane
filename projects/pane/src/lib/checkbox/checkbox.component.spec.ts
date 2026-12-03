import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnCheckbox } from './checkbox.component';

@Component({
  imports: [PnCheckbox],
  template: `<pn-checkbox
    name="options"
    value="news"
    [(checked)]="on"
    [indeterminate]="some()"
    [disabled]="disabled()"
    >Receive newsletter</pn-checkbox
  >`,
})
class ModelHost {
  readonly on = signal(false);
  readonly some = signal(false);
  readonly disabled = signal(false);
}

@Component({
  imports: [PnCheckbox],
  template: `<pn-checkbox label="Select row" />`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class LabelHost {}

@Component({
  imports: [PnCheckbox],
  template: `<pn-checkbox label="Select row">Row 1</pn-checkbox>`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class BothHost {}

@Component({
  imports: [PnCheckbox, ReactiveFormsModule],
  template: `<pn-checkbox [formControl]="control">Receive newsletter</pn-checkbox>`,
})
class FormHost {
  readonly control = new FormControl<boolean | null>(true);
}

@Component({
  imports: [PnCheckbox, ReactiveFormsModule],
  template: `<form [formGroup]="form">
    <pn-checkbox formControlName="field">Receive newsletter</pn-checkbox>
    <button type="reset">Reset</button>
  </form>`,
})
class ResetHost {
  readonly form = new FormGroup({ field: new FormControl(true, { nonNullable: true }) });
}

function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const el = fixture.nativeElement as HTMLElement;
  const box = el.querySelector('input') as HTMLInputElement;
  const label = el.querySelector('label') as HTMLLabelElement;
  const icon = () => el.querySelector('.pn-check-box path')?.getAttribute('d');
  return { fixture, el, box, label, icon, host: fixture.componentInstance };
}

describe('PnCheckbox', () => {
  afterEach(() => (document.body.innerHTML = ''));

  describe('markup and name', () => {
    it('is a native checkbox inside its label, followed by the drawn box and the text', () => {
      const { label, box } = setup(ModelHost);
      expect(label.className).toBe('pn-check');
      expect(Array.from(label.children).map((c) => c.className)).toEqual([
        'pn-check-input',
        'pn-check-box',
        'pn-check-label',
      ]);
      expect(box.type).toBe('checkbox');
      expect(label.querySelector('.pn-check-box')?.getAttribute('aria-hidden')).toBe('true');
      expect(label.textContent?.trim()).toBe('Receive newsletter');
      expect(box.hasAttribute('aria-label')).toBe(false);
    });

    it('passes name and value to the native checkbox', () => {
      const { box } = setup(ModelHost);
      expect(box.name).toBe('options');
      expect(box.value).toBe('news');
    });

    it('is named by label when there is no text, without an empty gap next to the box', async () => {
      const { box, el, fixture } = setup(LabelHost);
      await fixture.whenStable();
      expect(box.getAttribute('aria-label')).toBe('Select row');
      expect(el.querySelector('.pn-check-label:not([hidden])')).toBeNull();
      expect(box.hasAttribute('name')).toBe(false);
      expect(box.value).toBe('on');
    });

    it('prefers the visible text over label', async () => {
      const { box, label, fixture } = setup(BothHost);
      await fixture.whenStable();
      expect(box.hasAttribute('aria-label')).toBe(false);
      expect(label.querySelector('.pn-check-label:not([hidden])')?.textContent?.trim()).toBe(
        'Row 1',
      );
    });
  });

  describe('state', () => {
    it('toggles when the label is clicked and writes back through [(checked)]', async () => {
      const { label, box, host, fixture } = setup(ModelHost);
      expect(box.checked).toBe(false);
      label.click();
      await fixture.whenStable();
      expect(host.on()).toBe(true);
      expect(box.checked).toBe(true);
    });

    it('follows a value set from outside', async () => {
      const { box, host, fixture } = setup(ModelHost);
      host.on.set(true);
      await fixture.whenStable();
      expect(box.checked).toBe(true);
    });

    it('draws a tick, and a dash while indeterminate', async () => {
      const { box, icon, host, fixture } = setup(ModelHost);
      expect(icon()).toBe(PN_ICON_PATHS.check);
      expect(box.indeterminate).toBe(false);
      host.some.set(true);
      await fixture.whenStable();
      expect(box.indeterminate).toBe(true);
      expect(icon()).toBe(PN_ICON_PATHS.minus);
    });

    it('stays indeterminate after a click until the app says otherwise', async () => {
      const { box, host, fixture } = setup(ModelHost);
      host.some.set(true);
      await fixture.whenStable();
      box.click(); // the browser clears `indeterminate` on every click
      await fixture.whenStable();
      expect(host.on()).toBe(true);
      expect(box.indeterminate).toBe(true);
      host.some.set(false);
      await fixture.whenStable();
      expect(box.indeterminate).toBe(false);
    });

    it('is dimmed and cannot be changed while disabled', async () => {
      const { label, box, host, fixture } = setup(ModelHost);
      host.disabled.set(true);
      await fixture.whenStable();
      label.click();
      expect(box.disabled).toBe(true);
      expect(label.classList).toContain('pn-check-disabled');
      expect(host.on()).toBe(false);
    });
  });

  describe('ControlValueAccessor', () => {
    it('shows the value of the control and does not mark it dirty', async () => {
      const { box, host, fixture } = setup(FormHost);
      expect(box.checked).toBe(true);
      host.control.setValue(false);
      await fixture.whenStable();
      expect(box.checked).toBe(false);
      expect(host.control.dirty).toBe(false);
    });

    it('writes a click into the control', () => {
      const { label, host } = setup(FormHost);
      label.click();
      expect(host.control.value).toBe(false);
      expect(host.control.dirty).toBe(true);
    });

    it('shows the old value when the app takes a change back at once', async () => {
      const { box, host, fixture } = setup(FormHost);
      host.control.valueChanges.subscribe((v) => {
        if (v === false) host.control.setValue(true);
      });
      box.click();
      await fixture.whenStable();
      expect(host.control.value).toBe(true);
      expect(box.checked).toBe(true);
    });

    it('is touched on blur, not on click', () => {
      const { box, host } = setup(FormHost);
      box.focus();
      box.click();
      expect(host.control.touched).toBe(false);
      box.blur();
      expect(host.control.touched).toBe(true);
    });

    it('is unchecked after a reset to null', async () => {
      const { box, host, fixture } = setup(FormHost);
      host.control.reset();
      await fixture.whenStable();
      expect(box.checked).toBe(false);
    });

    it('follows the disabled state of the control and dims the row', async () => {
      const { box, label, host, fixture } = setup(FormHost);
      host.control.disable();
      await fixture.whenStable();
      expect(box.disabled).toBe(true);
      expect(label.classList).toContain('pn-check-disabled');
      host.control.enable();
      await fixture.whenStable();
      expect(box.disabled).toBe(false);
      expect(label.classList).not.toContain('pn-check-disabled');
    });

    it('keeps the initial value when a reset button resets an unchanged form', async () => {
      const { box, host, fixture } = setup(ResetHost);
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>('button[type=reset]')
        ?.click();
      await fixture.whenStable();
      expect(host.form.value.field).toBe(true);
      expect(box.checked).toBe(true);
    });

    it('goes back to the initial value when a reset button resets a changed form', async () => {
      const { box, host, fixture } = setup(ResetHost);
      box.click();
      await fixture.whenStable();
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>('button[type=reset]')
        ?.click();
      await fixture.whenStable();
      expect(host.form.value.field).toBe(true);
      expect(box.checked).toBe(true);
    });
  });
});
