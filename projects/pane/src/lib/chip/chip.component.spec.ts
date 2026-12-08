import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnChip } from './chip.component';

@Component({
  imports: [PnChip],
  template: `<pn-chip icon="heart" [(selected)]="on">Favourites</pn-chip>`,
})
class ModelHost {
  readonly on = signal(false);
}

@Component({
  imports: [PnChip],
  template: `<pn-chip
    ><svg pnIcon class="own" viewBox="0 0 24 24" aria-hidden="true"></svg>Nearby</pn-chip
  >`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class SlotHost {}

@Component({
  imports: [PnChip, ReactiveFormsModule],
  template: `<pn-chip [formControl]="control">Nearby</pn-chip>`,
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

describe('PnChip', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('is a toggle button of thin glass; the label can be cut with …', () => {
    const { button } = setup(ModelHost);
    expect(button.type).toBe('button');
    expect(button.className.split(' ').sort()).toEqual(['pn-chip', 'pn-glass', 'pn-glass-thin']);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.querySelector('.pn-chip-label')?.textContent?.trim()).toBe('Favourites');
  });

  it('keeps its host out of the layout, so that the chip is the item of the row', () => {
    const { button } = setup(ModelHost);
    expect(getComputedStyle(button.parentElement!).display).toBe('contents');
  });

  it('draws the icon before the label', () => {
    const { button } = setup(ModelHost);
    const svg = button.querySelector('svg');
    expect(svg?.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.heart);
    expect(svg?.getAttribute('width')).toBe('16');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(button.lastElementChild?.className).toBe('pn-chip-label');
  });

  it('takes a custom svg in the pnIcon slot, outside the label', () => {
    const { button } = setup(SlotHost);
    expect(button.querySelector(':scope > svg.own')).not.toBeNull();
    expect(button.querySelector('.pn-chip-label')?.textContent?.trim()).toBe('Nearby');
    expect(button.querySelectorAll('svg')).toHaveLength(1);
  });

  it('toggles on click and writes back through [(selected)]', async () => {
    const { button, host, fixture } = setup(ModelHost);
    button.click();
    await fixture.whenStable();
    expect(host.on()).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    button.click();
    await fixture.whenStable();
    expect(host.on()).toBe(false);
  });

  it('pops once after a click, not after a change from outside', () => {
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
      expect(button.getAttribute('aria-pressed')).toBe('true');
      expect(button.classList).not.toContain('pn-chip-pop');
      button.click();
      pass(20);
      expect(button.classList).toContain('pn-chip-pop');
      pass(520);
      expect(button.classList).not.toContain('pn-chip-pop');
    } finally {
      vi.useRealTimers();
    }
  });

  describe('ControlValueAccessor', () => {
    it('shows the value of the control and writes a toggle back', async () => {
      const { button, host, fixture } = setup(FormHost);
      expect(button.getAttribute('aria-pressed')).toBe('true');
      host.control.setValue(false);
      await fixture.whenStable();
      expect(button.getAttribute('aria-pressed')).toBe('false');
      expect(host.control.dirty).toBe(false);
      button.click();
      expect(host.control.value).toBe(true);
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

    it('is not selected after a reset to null', async () => {
      const { button, host, fixture } = setup(FormHost);
      host.control.reset();
      await fixture.whenStable();
      expect(button.getAttribute('aria-pressed')).toBe('false');
    });

    it('cannot be toggled while the control is disabled', async () => {
      const { button, host, fixture } = setup(FormHost);
      host.control.disable();
      await fixture.whenStable();
      button.click();
      expect(button.disabled).toBe(true);
      expect(host.control.value).toBe(true);
      host.control.enable();
      await fixture.whenStable();
      expect(button.disabled).toBe(false);
    });
  });
});
