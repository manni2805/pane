import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { PnI18n } from '../i18n/pn-i18n';
import { PnStepper } from './stepper.component';

@Component({
  imports: [PnStepper],
  template: `<pn-stepper
    label="Tickets"
    [(value)]="value"
    [min]="min()"
    [max]="max()"
    [step]="step()"
    [format]="format()"
    [disabled]="disabled()"
  />`,
})
class ModelHost {
  readonly value = signal<number | undefined>(2);
  readonly min = signal(0);
  readonly max = signal(5);
  readonly step = signal(1);
  readonly format = signal<((v: number) => string) | undefined>(undefined);
  readonly disabled = signal(false);
}

@Component({
  imports: [PnStepper],
  template: `<pn-stepper label="Tickets" />
    <pn-stepper
      label="People"
      min="1"
      max="2"
      decrementLabel="One person less"
      incrementLabel="One person more"
    />`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class DefaultsHost {}

@Component({
  imports: [PnStepper, ReactiveFormsModule],
  template: `<pn-stepper label="Tickets" [min]="1" [formControl]="control" />`,
})
class FormHost {
  readonly control = new FormControl<number | null>(3);
}

@Component({
  imports: [PnStepper, ReactiveFormsModule],
  template: `<form [formGroup]="form">
    <pn-stepper label="Tickets" formControlName="field" />
    <button type="reset">Reset</button>
  </form>`,
})
class ResetHost {
  readonly form = new FormGroup({ field: new FormControl(2, { nonNullable: true }) });
}

function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const steppers = Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('pn-stepper'),
  );
  const keys = (i = 0) => {
    const [minus, plus] = Array.from(steppers[i]!.querySelectorAll('button'));
    return { minus: minus!, plus: plus! };
  };
  const shown = (i = 0) => steppers[i]!.querySelector('output')?.textContent?.trim();
  return { fixture, steppers, keys, shown, host: fixture.componentInstance };
}

describe('PnStepper', () => {
  const lang = document.documentElement.lang;
  beforeEach(() => {
    document.documentElement.lang = 'en';
  });
  afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.lang = lang;
  });

  describe('markup and ARIA', () => {
    it('is a labelled group of two keys around the announced value', () => {
      const { steppers } = setup(ModelHost);
      const group = steppers[0]!;
      expect(group.classList).toContain('pn-stepper');
      expect(group.getAttribute('role')).toBe('group');
      expect(group.getAttribute('aria-label')).toBe('Tickets');
      expect(Array.from(group.children).map((c) => [c.tagName, c.className])).toEqual([
        ['BUTTON', 'pn-stepper-btn'],
        ['OUTPUT', 'pn-stepper-value'],
        ['BUTTON', 'pn-stepper-btn'],
      ]);
      expect(group.querySelector('output')?.getAttribute('aria-live')).toBe('polite');
      expect(Array.from(group.querySelectorAll('button')).map((b) => b.type)).toEqual([
        'button',
        'button',
      ]);
    });

    it('names the keys in the language of the page and switches with it', async () => {
      const { keys, fixture } = setup(DefaultsHost);
      expect(keys().minus.getAttribute('aria-label')).toBe('Less');
      expect(keys().plus.getAttribute('aria-label')).toBe('More');
      TestBed.inject(PnI18n).setLang('de');
      await fixture.whenStable();
      expect(keys().minus.getAttribute('aria-label')).toBe('Weniger');
      expect(keys().plus.getAttribute('aria-label')).toBe('Mehr');
    });

    it('takes own names for the keys', () => {
      const { keys } = setup(DefaultsHost);
      expect(keys(1).minus.getAttribute('aria-label')).toBe('One person less');
      expect(keys(1).plus.getAttribute('aria-label')).toBe('One person more');
    });
  });

  describe('value', () => {
    it('counts up and down and writes back through [(value)]', async () => {
      const { keys, shown, host, fixture } = setup(ModelHost);
      keys().plus.click();
      await fixture.whenStable();
      expect(host.value()).toBe(3);
      expect(shown()).toBe('3');
      keys().minus.click();
      keys().minus.click();
      await fixture.whenStable();
      expect(host.value()).toBe(1);
    });

    it('starts at min without a value', async () => {
      const { shown, keys, fixture } = setup(DefaultsHost);
      expect(shown(0)).toBe('0');
      expect(shown(1)).toBe('1');
      keys(1).plus.click();
      await fixture.whenStable();
      expect(shown(1)).toBe('2');
    });

    it('goes from 0 to 99 in steps of 1 by default', async () => {
      const { keys, shown, fixture } = setup(DefaultsHost);
      expect(keys().minus.disabled).toBe(true);
      for (let i = 0; i < 120; i++) keys().plus.click();
      await fixture.whenStable();
      expect(shown()).toBe('99');
      expect(keys().plus.disabled).toBe(true);
    });

    it('disables the key at the edge of the range', async () => {
      const { keys, host, fixture } = setup(ModelHost);
      expect([keys().minus.disabled, keys().plus.disabled]).toEqual([false, false]);
      host.value.set(5);
      await fixture.whenStable();
      expect([keys().minus.disabled, keys().plus.disabled]).toEqual([false, true]);
      host.value.set(0);
      await fixture.whenStable();
      expect([keys().minus.disabled, keys().plus.disabled]).toEqual([true, false]);
    });

    it('stops at the edge when the step is wider than the rest', async () => {
      const { keys, host, fixture } = setup(ModelHost);
      host.step.set(4);
      await fixture.whenStable();
      keys().plus.click();
      expect(host.value()).toBe(5);
    });

    it('adds decimal steps without rounding noise', async () => {
      const { keys, shown, host, fixture } = setup(ModelHost);
      host.value.set(0.2);
      host.step.set(0.1);
      await fixture.whenStable();
      keys().plus.click();
      await fixture.whenStable();
      expect(host.value()).toBe(0.3);
      expect(shown()).toBe('0.3');
    });
  });

  describe('display', () => {
    it('writes numbers in the format of the language', async () => {
      const { shown, host, fixture } = setup(ModelHost);
      host.max.set(5000);
      host.value.set(1250.5);
      await fixture.whenStable();
      expect(shown()).toBe('1,250.5');
      TestBed.inject(PnI18n).setLang('de');
      await fixture.whenStable();
      expect(shown()).toBe('1.250,5');
    });

    it('uses format when the app sets one', async () => {
      const { shown, host, fixture } = setup(ModelHost);
      host.format.set((v) => `${v} kg`);
      await fixture.whenStable();
      expect(shown()).toBe('2 kg');
    });
  });

  it('locks both keys while disabled', async () => {
    const { keys, steppers, host, fixture } = setup(ModelHost);
    host.disabled.set(true);
    await fixture.whenStable();
    expect([keys().minus.disabled, keys().plus.disabled]).toEqual([true, true]);
    expect(steppers[0]?.getAttribute('aria-disabled')).toBe('true');
    keys().plus.click();
    expect(host.value()).toBe(2);
  });

  describe('ControlValueAccessor', () => {
    it('shows the value of the control and writes a change back', async () => {
      const { keys, shown, host, fixture } = setup(FormHost);
      expect(shown()).toBe('3');
      host.control.setValue(7);
      await fixture.whenStable();
      expect(shown()).toBe('7');
      expect(host.control.dirty).toBe(false);
      keys().plus.click();
      expect(host.control.value).toBe(8);
      expect(host.control.dirty).toBe(true);
    });

    it('is not dirty after a press at the edge that arrives before the key is disabled', () => {
      const { keys, host } = setup(FormHost);
      host.control.setValue(1);
      keys().minus.click();
      expect(host.control.value).toBe(1);
      expect(host.control.dirty).toBe(false);
    });

    it('is touched when focus leaves the stepper, not when it moves between the keys', () => {
      const { keys, host } = setup(FormHost);
      keys().minus.focus();
      keys().plus.focus();
      expect(host.control.touched).toBe(false);
      keys().plus.blur();
      expect(host.control.touched).toBe(true);
    });

    it('shows min after a reset to null', async () => {
      const { shown, host, fixture } = setup(FormHost);
      host.control.reset();
      await fixture.whenStable();
      expect(shown()).toBe('1');
    });

    it('follows the disabled state of the control', async () => {
      const { keys, host, fixture } = setup(FormHost);
      host.control.disable();
      await fixture.whenStable();
      expect([keys().minus.disabled, keys().plus.disabled]).toEqual([true, true]);
      host.control.enable();
      await fixture.whenStable();
      expect([keys().minus.disabled, keys().plus.disabled]).toEqual([false, false]);
    });

    it('goes back to the initial value after a reset button and keeps counting', async () => {
      const { keys, shown, host, fixture } = setup(ResetHost);
      keys().plus.click();
      await fixture.whenStable();
      expect(shown()).toBe('3');
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>('button[type=reset]')
        ?.click();
      await fixture.whenStable();
      expect(host.form.value.field).toBe(2);
      expect(shown()).toBe('2');
      keys().plus.click();
      await fixture.whenStable();
      expect(shown()).toBe('3');
    });
  });
});
