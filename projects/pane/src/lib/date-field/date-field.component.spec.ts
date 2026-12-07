import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnDateField } from './date-field.component';

@Component({
  imports: [PnDateField],
  template: `<pn-date-field
      id="start"
      name="start"
      label="From"
      min="2026-01-01"
      max="2026-12-31"
      step="1"
      required
      [mode]="mode()"
      [icon]="icon()"
      [hint]="hint()"
      [error]="error()"
      [(value)]="value"
    />
    <pn-date-field label="Custom"><svg pnIcon class="custom"></svg></pn-date-field>`,
})
class Host {
  readonly mode = signal<'date' | 'time' | 'datetime'>('date');
  readonly icon = signal<string | undefined>(undefined);
  readonly hint = signal<string | undefined>(undefined);
  readonly error = signal<string | undefined>(undefined);
  readonly value = signal('2026-11-12');
}

@Component({
  imports: [PnDateField, ReactiveFormsModule],
  template: `<pn-date-field [formControl]="control" mode="time" label="Start" />`,
})
class FormHost {
  readonly control = new FormControl<string | null>('14:30');
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector('input')!;
  const iconPath = () => input.parentElement?.querySelector('path')?.getAttribute('d');
  return { fixture, el, input, iconPath, host: fixture.componentInstance };
}

describe('PnDateField', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('is a labelled native date input with a calendar icon in pn-field pn-field-date', async () => {
    const { el, input, iconPath } = await setup(Host);
    expect(input.type).toBe('date');
    expect(el.querySelector('label')?.control).toBe(input);
    expect(Array.from(input.parentElement!.classList)).toEqual(['pn-field', 'pn-field-date']);
    expect(iconPath()).toBe(PN_ICON_PATHS.calendar);
    expect([input.id, input.name, input.required]).toEqual(['start', 'start', true]);
    expect([input.min, input.max, input.step]).toEqual(['2026-01-01', '2026-12-31', '1']);
  });

  it('switches the native type and icon with mode', async () => {
    const { fixture, input, iconPath, host } = await setup(Host);
    host.mode.set('time');
    await fixture.whenStable();
    expect(input.type).toBe('time');
    expect(iconPath()).toBe(PN_ICON_PATHS.clock);
    host.mode.set('datetime');
    await fixture.whenStable();
    expect(input.type).toBe('datetime-local');
    expect(iconPath()).toBe(PN_ICON_PATHS.calendar);
    host.mode.set('date');
    await fixture.whenStable();
    expect(input.value).toBe('2026-11-12'); // the browser dropped it while the type was time
  });

  it('shows the value when mode and value change together', async () => {
    const { fixture, input, host } = await setup(Host);
    host.mode.set('time');
    host.value.set('08:15');
    await fixture.whenStable();
    expect(input.value).toBe('08:15');
  });

  it('takes another icon by name or as custom svg instead of the default', async () => {
    const { fixture, el, iconPath, host } = await setup(Host);
    host.icon.set('bell');
    await fixture.whenStable();
    expect(iconPath()).toBe(PN_ICON_PATHS.bell);
    const custom = el.querySelectorAll('pn-date-field')[1]!;
    expect(custom.querySelectorAll('svg')).toHaveLength(1);
    expect(custom.querySelector('svg.custom')).not.toBeNull();
  });

  it('binds the browser format in both directions, independent of the display language', async () => {
    const { fixture, input, host } = await setup(Host);
    expect(input.value).toBe('2026-11-12');
    input.value = '2026-03-04';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.value()).toBe('2026-03-04');
    host.value.set('');
    await fixture.whenStable();
    expect(input.value).toBe('');
  });

  it('shows the hint, and the error in its place', async () => {
    const { fixture, input, host } = await setup(Host);
    const line = () => document.getElementById(input.getAttribute('aria-describedby') ?? '');
    host.hint.set('First day');
    await fixture.whenStable();
    expect(line()?.textContent?.trim()).toBe('First day');
    host.error.set('Choose a day in 2026.');
    await fixture.whenStable();
    expect(line()?.textContent?.trim()).toBe('Choose a day in 2026.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.parentElement?.classList).toContain('pn-field-error');
  });

  it('is a form control: value, touched on blur, disabled, reset to null', async () => {
    const { fixture, input, host } = await setup(FormHost);
    expect(input.value).toBe('14:30');
    input.value = '09:00';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.control.value).toBe('09:00');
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
