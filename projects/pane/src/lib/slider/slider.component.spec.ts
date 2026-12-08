import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { PnSlider } from './slider.component';

@Component({
  imports: [PnSlider],
  template: `<pn-slider
    label="Volume"
    [(value)]="value"
    [min]="min()"
    [max]="max()"
    [step]="step()"
    [valueText]="text()"
    [disabled]="disabled()"
  />`,
})
class ModelHost {
  readonly value = signal<number | undefined>(30);
  readonly min = signal(0);
  readonly max = signal(100);
  readonly step = signal<number | undefined>(undefined);
  readonly text = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
}

@Component({ imports: [PnSlider], template: `<pn-slider label="Radius" />` })
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class DefaultsHost {}

@Component({
  imports: [PnSlider, ReactiveFormsModule],
  template: `<pn-slider label="Volume" [min]="10" [formControl]="control" />`,
})
class FormHost {
  readonly control = new FormControl<number | null>(55);
}

@Component({
  imports: [PnSlider, ReactiveFormsModule],
  template: `<form [formGroup]="form">
    <pn-slider label="Volume" formControlName="field" />
    <button type="reset">Reset</button>
  </form>`,
})
class ResetHost {
  readonly form = new FormGroup({ field: new FormControl(70, { nonNullable: true }) });
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const range = fixture.nativeElement.querySelector('input') as HTMLInputElement;
  const frac = () => parseFloat(range.style.getPropertyValue('--pn-frac'));
  const drag = (v: number) => {
    range.value = String(v);
    range.dispatchEvent(new Event('input', { bubbles: true }));
  };
  return { fixture, range, frac, drag, host: fixture.componentInstance };
}

describe('PnSlider', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('is a native range with the label as its name; the browser handles the keyboard', async () => {
    const { range } = await setup(ModelHost);
    expect(range.type).toBe('range');
    expect(range.className).toBe('pn-slider');
    expect(range.getAttribute('aria-label')).toBe('Volume');
    expect(range.hasAttribute('aria-valuetext')).toBe(false);
    expect(range.hasAttribute('step')).toBe(false);
    expect(getComputedStyle(range.parentElement!).display).toBe('contents');
  });

  it('goes from 0 to 100 and starts at min by default', async () => {
    const { range, frac } = await setup(DefaultsHost);
    expect([range.min, range.max, range.value]).toEqual(['0', '100', '0']);
    expect(frac()).toBe(0);
  });

  it('announces the value in words', async () => {
    const { range, host, fixture } = await setup(ModelHost);
    host.text.set('30 percent');
    await fixture.whenStable();
    expect(range.getAttribute('aria-valuetext')).toBe('30 percent');
  });

  it('reports numbers through [(value)] while it is dragged', async () => {
    const { drag, frac, host, fixture } = await setup(ModelHost);
    drag(70);
    await fixture.whenStable();
    expect(host.value()).toBe(70);
    expect(frac()).toBe(0.7);
  });

  it('fills the track up to the value inside its own range', async () => {
    const { range, frac, host, fixture } = await setup(ModelHost);
    host.min.set(20);
    host.max.set(60);
    host.step.set(5);
    await fixture.whenStable();
    expect(frac()).toBe(0.25);
    expect(range.value).toBe('30');
    expect(range.step).toBe('5');
  });

  it('never fills beyond the track', async () => {
    const { frac, host, fixture } = await setup(ModelHost);
    host.value.set(130);
    await fixture.whenStable();
    expect(frac()).toBe(1);
    host.value.set(-5);
    await fixture.whenStable();
    expect(frac()).toBe(0);
    host.value.set(0);
    host.max.set(0); // an empty range must not divide by zero
    await fixture.whenStable();
    expect(frac()).toBe(0);
  });

  it('puts the handle back on the value when the range grows later', async () => {
    const { range, host, fixture } = await setup(ModelHost);
    host.value.set(150);
    await fixture.whenStable();
    expect(range.value).toBe('100'); // clamped by the browser
    host.max.set(200);
    await fixture.whenStable();
    expect(range.value).toBe('150');
  });

  it('is disabled through the input', async () => {
    const { range, host, fixture } = await setup(ModelHost);
    expect(range.disabled).toBe(false);
    host.disabled.set(true);
    await fixture.whenStable();
    expect(range.hasAttribute('disabled')).toBe(true);
  });

  describe('ControlValueAccessor', () => {
    it('shows the value of the control and writes a number back', async () => {
      const { range, frac, drag, host, fixture } = await setup(FormHost);
      expect(range.value).toBe('55');
      expect(frac()).toBe(0.5);
      host.control.setValue(100);
      await fixture.whenStable();
      expect(range.value).toBe('100');
      expect(host.control.dirty).toBe(false);
      drag(40);
      expect(host.control.value).toBe(40);
      expect(host.control.dirty).toBe(true);
    });

    it('shows the old value when the app takes a change back at once', async () => {
      const { range, drag, host, fixture } = await setup(FormHost);
      host.control.valueChanges.subscribe((v) => {
        if (v !== 55) host.control.setValue(55);
      });
      drag(90);
      await fixture.whenStable();
      expect(range.value).toBe('55');
    });

    it('is touched on blur, not while dragging', async () => {
      const { range, drag, host } = await setup(FormHost);
      range.focus();
      drag(40);
      expect(host.control.touched).toBe(false);
      range.blur();
      expect(host.control.touched).toBe(true);
    });

    it('goes back to min after a reset to null', async () => {
      const { range, host, fixture } = await setup(FormHost);
      host.control.reset();
      await fixture.whenStable();
      expect(range.value).toBe('10');
    });

    it('follows the disabled state of the control', async () => {
      const { range, host, fixture } = await setup(FormHost);
      host.control.disable();
      await fixture.whenStable();
      expect(range.disabled).toBe(true);
      host.control.enable();
      await fixture.whenStable();
      expect(range.disabled).toBe(false);
    });

    it('keeps the initial value when a reset button resets an unchanged form', async () => {
      const { range, host, fixture } = await setup(ResetHost);
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>('button[type=reset]')
        ?.click();
      await fixture.whenStable();
      expect(host.form.value.field).toBe(70);
      expect(range.value).toBe('70');
    });

    it('goes back to the initial value when a reset button resets a changed form', async () => {
      const { range, drag, host, fixture } = await setup(ResetHost);
      drag(20);
      await fixture.whenStable();
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>('button[type=reset]')
        ?.click();
      await fixture.whenStable();
      expect(host.form.value.field).toBe(70);
      expect(range.value).toBe('70');
    });
  });
});
