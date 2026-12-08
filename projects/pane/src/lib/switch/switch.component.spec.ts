import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PnSwitch } from './switch.component';

@Component({
  imports: [PnSwitch],
  template: `<pn-switch label="Notifications" [(checked)]="on" [disabled]="disabled()" />`,
})
class ModelHost {
  readonly on = signal(false);
  readonly disabled = signal(false);
}

@Component({
  imports: [PnSwitch],
  template: `<pn-switch label="Notifications" disabled />`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class DefaultsHost {}

@Component({
  imports: [PnSwitch, ReactiveFormsModule],
  template: `<pn-switch label="Notifications" [formControl]="control" />`,
})
class FormHost {
  readonly control = new FormControl<boolean | null>(true);
}

function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
  return { fixture, button, host: fixture.componentInstance };
}

describe('PnSwitch', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('is a native button with the switch role, the label as its name and a knob', () => {
    const { button } = setup(ModelHost);
    expect(button.type).toBe('button');
    expect(button.className).toBe('pn-switch');
    expect(button.getAttribute('role')).toBe('switch');
    expect(button.getAttribute('aria-label')).toBe('Notifications');
    expect(button.getAttribute('aria-checked')).toBe('false');
    expect(button.querySelector('span.pn-switch-knob')).not.toBeNull();
  });

  it('keeps its host out of the layout, so that the switch is the flex item of a row', () => {
    const { button } = setup(ModelHost);
    expect(button.parentElement?.tagName).toBe('PN-SWITCH');
    expect(getComputedStyle(button.parentElement!).display).toBe('contents');
  });

  it('is off by default and takes disabled as a plain attribute', () => {
    const { button } = setup(DefaultsHost);
    expect(button.getAttribute('aria-checked')).toBe('false');
    expect(button.hasAttribute('disabled')).toBe(true);
  });

  it('toggles on click and writes back through [(checked)]', async () => {
    const { button, host, fixture } = setup(ModelHost);
    button.click();
    await fixture.whenStable();
    expect(host.on()).toBe(true);
    expect(button.getAttribute('aria-checked')).toBe('true');
    button.click();
    await fixture.whenStable();
    expect(host.on()).toBe(false);
    expect(button.getAttribute('aria-checked')).toBe('false');
  });

  it('follows a value set from outside', async () => {
    const { button, host, fixture } = setup(ModelHost);
    host.on.set(true);
    await fixture.whenStable();
    expect(button.getAttribute('aria-checked')).toBe('true');
  });

  it('does nothing while disabled', async () => {
    const { button, host, fixture } = setup(ModelHost);
    host.disabled.set(true);
    await fixture.whenStable();
    button.click();
    expect(button.disabled).toBe(true);
    expect(host.on()).toBe(false);
  });

  it('flips the knob after a click, not after a change from outside', () => {
    // Controlled time: the class is on for half a second only, which a busy machine can miss.
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'],
    });
    try {
      const { button, host, fixture } = setup(ModelHost);
      const pass = (ms: number) => {
        vi.advanceTimersByTime(ms);
        fixture.detectChanges();
      };
      host.on.set(true);
      pass(50);
      expect(button.classList).not.toContain('pn-switch-flip');
      button.click();
      pass(20);
      expect(button.classList).toContain('pn-switch-flip');
      pass(520);
      expect(button.classList).not.toContain('pn-switch-flip');
    } finally {
      vi.useRealTimers();
    }
  });

  describe('ControlValueAccessor', () => {
    it('shows the value of the control and does not mark it dirty', async () => {
      const { button, host, fixture } = setup(FormHost);
      expect(button.getAttribute('aria-checked')).toBe('true');
      host.control.setValue(false);
      await fixture.whenStable();
      expect(button.getAttribute('aria-checked')).toBe('false');
      expect(host.control.dirty).toBe(false);
    });

    it('writes a toggle into the control', () => {
      const { button, host } = setup(FormHost);
      button.click();
      expect(host.control.value).toBe(false);
      expect(host.control.dirty).toBe(true);
    });

    it('is touched on blur, not on click', () => {
      const { button, host } = setup(FormHost);
      button.focus();
      button.click();
      expect(host.control.touched).toBe(false);
      button.blur();
      expect(host.control.touched).toBe(true);
    });

    it('is off after a reset to null', async () => {
      const { button, host, fixture } = setup(FormHost);
      host.control.reset();
      await fixture.whenStable();
      expect(button.getAttribute('aria-checked')).toBe('false');
    });

    it('follows the disabled state of the control', async () => {
      const { button, host, fixture } = setup(FormHost);
      host.control.disable();
      await fixture.whenStable();
      expect(button.disabled).toBe(true);
      host.control.enable();
      await fixture.whenStable();
      expect(button.disabled).toBe(false);
    });
  });
});
