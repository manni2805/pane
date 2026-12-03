import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PnTextArea } from './text-area.component';

@Component({
  imports: [PnTextArea],
  template: `<pn-text-area label="Note" [hint]="hint()" [error]="error()" [(value)]="value" />
    <pn-text-area
      id="message"
      name="message"
      rows="6"
      placeholder="Your message"
      maxlength="280"
      minlength="3"
      aria-label="Message"
      required
      readonly
      disabled
    />`,
})
class Host {
  readonly hint = signal<string | undefined>('At most 280 characters.');
  readonly error = signal<string | undefined>(undefined);
  readonly value = signal('First line\nsecond line');
}

@Component({
  imports: [PnTextArea, ReactiveFormsModule],
  template: `<pn-text-area [formControl]="control" label="Note" />`,
})
class FormHost {
  readonly control = new FormControl<string | null>('Hello');
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const areas = Array.from(el.querySelectorAll('textarea'));
  return { fixture, el, areas, area: areas[0]!, host: fixture.componentInstance };
}

describe('PnTextArea', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('is a labelled textarea with three lines in pn-field pn-field-area', async () => {
    const { el, area } = await setup(Host);
    expect(area.rows).toBe(3);
    expect(el.querySelector('label')?.control).toBe(area);
    expect(Array.from(area.parentElement!.classList)).toEqual(['pn-field', 'pn-field-area']);
  });

  it('passes the native attributes on', async () => {
    const { areas } = await setup(Host);
    const area = areas[1]!;
    expect([area.id, area.name, area.rows, area.placeholder]).toEqual([
      'message',
      'message',
      6,
      'Your message',
    ]);
    expect([area.maxLength, area.minLength]).toEqual([280, 3]);
    expect([area.required, area.readOnly, area.disabled]).toEqual([true, true, true]);
    expect(area.getAttribute('aria-label')).toBe('Message');
    expect(document.querySelectorAll('#message')).toHaveLength(1);
  });

  it('shows the hint, and the error in its place', async () => {
    const { fixture, area, host } = await setup(Host);
    const line = () => document.getElementById(area.getAttribute('aria-describedby') ?? '');
    expect(line()?.textContent?.trim()).toBe('At most 280 characters.');
    expect(area.hasAttribute('aria-invalid')).toBe(false);
    host.error.set('Write a shorter note.');
    await fixture.whenStable();
    expect(line()?.textContent?.trim()).toBe('Write a shorter note.');
    expect(line()?.querySelector('svg')).not.toBeNull();
    expect(area.getAttribute('aria-invalid')).toBe('true');
    expect(area.parentElement?.classList).toContain('pn-field-error');
  });

  it('binds multi-line text in both directions', async () => {
    const { fixture, area, host } = await setup(Host);
    expect(area.value).toBe('First line\nsecond line');
    area.value = 'a\nb';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.value()).toBe('a\nb');
    host.value.set('c');
    await fixture.whenStable();
    expect(area.value).toBe('c');
  });

  it('is a form control: value, touched on blur, disabled, reset to null', async () => {
    const { fixture, area, host } = await setup(FormHost);
    expect(area.value).toBe('Hello');
    area.value = 'Bye';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.control.value).toBe('Bye');
    expect(host.control.touched).toBe(false);
    area.dispatchEvent(new FocusEvent('blur'));
    expect(host.control.touched).toBe(true);
    host.control.disable();
    await fixture.whenStable();
    expect(area.disabled).toBe(true);
    host.control.reset();
    await fixture.whenStable();
    expect(area.value).toBe('');
  });
});
