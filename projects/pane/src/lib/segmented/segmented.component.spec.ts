import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PnSegmented, type PnSegmentedOption } from './segmented.component';

const OPTIONS: PnSegmentedOption[] = [
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
  { value: 'year', label: 'Year' },
];

@Component({
  imports: [PnSegmented],
  template: `<pn-segmented [options]="options()" [(value)]="value" [label]="label()" />
    <button type="button" class="outside">Outside</button>`,
})
class ModelHost {
  readonly options = signal<PnSegmentedOption[]>(OPTIONS);
  readonly value = signal<string | undefined>('month');
  readonly label = signal<string | undefined>('Period');
}

@Component({
  imports: [PnSegmented, ReactiveFormsModule],
  template: `<pn-segmented [options]="options" [formControl]="control" label="Period" />
    <button type="button" class="outside">Outside</button>`,
})
class FormHost {
  readonly options = OPTIONS;
  readonly control = new FormControl<string>('quarter', { nonNullable: true });
}

@Component({
  imports: [PnSegmented, ReactiveFormsModule],
  template: `<pn-segmented [options]="options" [formControl]="control" label="Period" />`,
})
class NullableHost {
  readonly options = OPTIONS;
  readonly control = new FormControl<string | null>('year');
}

function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const el = fixture.nativeElement as HTMLElement;
  const group = () => el.querySelector('pn-segmented') as HTMLElement;
  const items = () => Array.from(group().querySelectorAll<HTMLButtonElement>('.pn-seg-item'));
  const key = async (target: HTMLElement, k: string) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  };
  return { fixture, el, group, items, key, host: fixture.componentInstance };
}

describe('PnSegmented', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('puts each label into pn-seg-label, which cuts long labels with …', () => {
    const { items } = setup(ModelHost);
    expect(items().map((b) => b.querySelector('.pn-seg-label')?.textContent?.trim())).toEqual([
      'Month',
      'Quarter',
      'Year',
    ]);
  });

  describe('markup and ARIA', () => {
    it('is a labelled radio group with the pn-seg classes of components.css', () => {
      const { group, items } = setup(ModelHost);
      expect(group().classList).toContain('pn-seg');
      expect(group().getAttribute('role')).toBe('radiogroup');
      expect(group().getAttribute('aria-label')).toBe('Period');
      expect(items().map((b) => b.textContent?.trim())).toEqual(['Month', 'Quarter', 'Year']);
      for (const b of items()) {
        expect(b.getAttribute('role')).toBe('radio');
        expect(b.getAttribute('type')).toBe('button');
      }
    });

    it('marks the selected option with aria-checked', () => {
      const { items } = setup(ModelHost);
      expect(items().map((b) => b.getAttribute('aria-checked'))).toEqual([
        'true',
        'false',
        'false',
      ]);
    });

    it('sets lang on an option that names its language, e.g. in a language switch', async () => {
      const { items, host, fixture } = setup(ModelHost);
      expect(items().some((b) => b.hasAttribute('lang'))).toBe(false);
      host.options.set([
        { value: 'de', label: 'Deutsch', lang: 'de' },
        { value: 'en', label: 'English', lang: 'en' },
        { value: 'system', label: 'System' },
      ]);
      await fixture.whenStable();
      expect(items().map((b) => b.getAttribute('lang'))).toEqual(['de', 'en', null]);
      expect(items()[0]?.querySelector('.pn-seg-label')?.hasAttribute('lang')).toBe(false);
    });

    it('has no aria-label without a label', async () => {
      const { group, host, fixture } = setup(ModelHost);
      host.label.set(undefined);
      await fixture.whenStable();
      expect(group().hasAttribute('aria-label')).toBe(false);
    });
  });

  describe('focus (roving tabindex)', () => {
    it('puts only the selected option in the tab order', () => {
      const { items } = setup(ModelHost);
      expect(items().map((b) => b.tabIndex)).toEqual([0, -1, -1]);
    });

    it('puts the first option in the tab order when nothing is selected', async () => {
      const { items, host, fixture } = setup(ModelHost);
      host.value.set(undefined);
      await fixture.whenStable();
      expect(items().map((b) => b.tabIndex)).toEqual([0, -1, -1]);
    });

    it('puts the first option in the tab order when the value matches no option', async () => {
      const { items, host, fixture } = setup(ModelHost);
      host.value.set('decade');
      await fixture.whenStable();
      expect(items().map((b) => b.tabIndex)).toEqual([0, -1, -1]);
    });
  });

  describe('selection with model()', () => {
    it('selects an option on click and writes it back through [(value)]', async () => {
      const { items, host, fixture } = setup(ModelHost);
      items()[2]?.click();
      await fixture.whenStable();
      expect(host.value()).toBe('year');
      expect(items()[2]?.getAttribute('aria-checked')).toBe('true');
    });

    it('follows a value set from outside', async () => {
      const { items, host, fixture } = setup(ModelHost);
      host.value.set('quarter');
      await fixture.whenStable();
      expect(items().map((b) => b.getAttribute('aria-checked'))).toEqual([
        'false',
        'true',
        'false',
      ]);
    });
  });

  describe('keyboard like a radio group', () => {
    it('selects and focuses the next option with ArrowRight and ArrowDown', async () => {
      const { items, key, host } = setup(ModelHost);
      items()[0]?.focus();
      await key(items()[0]!, 'ArrowRight');
      expect(host.value()).toBe('quarter');
      expect(document.activeElement).toBe(items()[1]);
      await key(items()[1]!, 'ArrowDown');
      expect(host.value()).toBe('year');
      expect(document.activeElement).toBe(items()[2]);
    });

    it('selects the previous option with ArrowLeft and ArrowUp', async () => {
      const { items, key, host, fixture } = setup(ModelHost);
      host.value.set('year');
      await fixture.whenStable();
      await key(items()[2]!, 'ArrowLeft');
      expect(host.value()).toBe('quarter');
      await key(items()[1]!, 'ArrowUp');
      expect(host.value()).toBe('month');
    });

    it('wraps around at both ends', async () => {
      const { items, key, host } = setup(ModelHost);
      await key(items()[0]!, 'ArrowLeft');
      expect(host.value()).toBe('year');
      await key(items()[2]!, 'ArrowRight');
      expect(host.value()).toBe('month');
    });

    it('starts from the focused option while nothing is selected', async () => {
      const { items, key, host, fixture } = setup(ModelHost);
      host.value.set(undefined);
      await fixture.whenStable();
      await key(items()[1]!, 'ArrowRight');
      expect(host.value()).toBe('year');
      expect(document.activeElement).toBe(items()[2]);
    });

    it('leaves other keys alone (Tab moves out of the group)', async () => {
      const { items, host } = setup(ModelHost);
      const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      items()[0]?.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      expect(host.value()).toBe('month');
    });
  });

  describe('ControlValueAccessor', () => {
    it('shows the value of the form control', () => {
      const { items } = setup(FormHost);
      expect(items().map((b) => b.getAttribute('aria-checked'))).toEqual([
        'false',
        'true',
        'false',
      ]);
    });

    it('writes a selection into the form control and marks it dirty', async () => {
      const { items, host, fixture } = setup(FormHost);
      items()[2]?.click();
      await fixture.whenStable();
      expect(host.control.value).toBe('year');
      expect(host.control.dirty).toBe(true);
    });

    it('does not report a value written by the form back as a change', async () => {
      const { host, fixture, items } = setup(FormHost);
      host.control.setValue('month');
      await fixture.whenStable();
      expect(host.control.dirty).toBe(false);
      expect(items()[0]?.getAttribute('aria-checked')).toBe('true');
    });

    it('marks the control touched when focus leaves the group, not on selection', async () => {
      const { items, el, host, fixture } = setup(FormHost);
      items()[1]?.focus();
      items()[2]?.click();
      await fixture.whenStable();
      expect(host.control.touched).toBe(false);
      const outside = el.querySelector('.outside') as HTMLButtonElement;
      items()[2]?.dispatchEvent(
        new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }),
      );
      expect(host.control.touched).toBe(true);
    });

    it('stays untouched while focus moves between its own options', async () => {
      const { items, host } = setup(FormHost);
      items()[0]?.dispatchEvent(
        new FocusEvent('focusout', { bubbles: true, relatedTarget: items()[1] ?? null }),
      );
      expect(host.control.touched).toBe(false);
    });

    it('does not mark the form dirty when the selected option is clicked again', async () => {
      const { items, host, fixture } = setup(FormHost);
      items()[1]?.click();
      await fixture.whenStable();
      expect(host.control.dirty).toBe(false);
    });

    it('selects nothing after a reset to null and keeps the first option reachable', async () => {
      const { items, host, fixture } = setup(NullableHost);
      host.control.reset();
      await fixture.whenStable();
      expect(items().map((b) => b.getAttribute('aria-checked'))).toEqual([
        'false',
        'false',
        'false',
      ]);
      expect(items().map((b) => b.tabIndex)).toEqual([0, -1, -1]);
    });

    it('disables every option when the control is disabled', async () => {
      const { items, host, fixture } = setup(FormHost);
      host.control.disable();
      await fixture.whenStable();
      expect(items().every((b) => b.disabled)).toBe(true);
      host.control.enable();
      await fixture.whenStable();
      expect(items().every((b) => !b.disabled)).toBe(true);
    });

    it('dims the whole group with pn-seg-disabled and tells assistive technology', async () => {
      const { group, host, fixture } = setup(FormHost);
      expect(group().classList).not.toContain('pn-seg-disabled');
      expect(group().hasAttribute('aria-disabled')).toBe(false);
      host.control.disable();
      await fixture.whenStable();
      expect(group().classList).toContain('pn-seg-disabled');
      expect(group().getAttribute('aria-disabled')).toBe('true');
      host.control.enable();
      await fixture.whenStable();
      expect(group().classList).not.toContain('pn-seg-disabled');
      expect(group().hasAttribute('aria-disabled')).toBe(false);
    });
  });

  describe('sliding thumb (pn-slide)', () => {
    /** jsdom has no layout: three options of 100 px next to each other, 2 px inside the group. */
    function layout(items: HTMLElement[], width = 100) {
      items.forEach((item, i) => {
        Object.defineProperty(item, 'offsetWidth', { configurable: true, value: width });
        Object.defineProperty(item, 'offsetLeft', { configurable: true, value: 2 + i * width });
      });
    }
    const pointer = (
      target: HTMLElement,
      type: string,
      clientX: number,
      init: PointerEventInit = {},
    ) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          buttons: type === 'pointerup' ? 0 : 1,
          clientX,
          ...init,
        }),
      );
    const thumbOf = (group: HTMLElement) => group.querySelector('.pn-seg-thumb') as HTMLElement;

    it('has a decorative thumb behind the options', () => {
      const { group } = setup(ModelHost);
      expect(group().classList).toContain('pn-slide');
      expect(thumbOf(group()).classList).toContain('pn-slide-thumb');
      expect(thumbOf(group()).getAttribute('aria-hidden')).toBe('true');
      expect(group().firstElementChild).toBe(thumbOf(group()));
    });

    it('puts the thumb under the selected option and follows the value', async () => {
      const { group, items, host, fixture } = setup(ModelHost);
      layout(items());
      host.value.set('year');
      await fixture.whenStable();
      expect(thumbOf(group()).style.getPropertyValue('translate')).toBe('202px');
      expect(thumbOf(group()).style.width).toBe('100px');
      expect(thumbOf(group()).style.opacity).toBe('1');
    });

    it('follows a value written by the form', async () => {
      const { group, items, host, fixture } = setup(FormHost);
      layout(items());
      host.control.setValue('month');
      await fixture.whenStable();
      expect(thumbOf(group()).style.getPropertyValue('translate')).toBe('2px');
    });

    it('hides the thumb while nothing is selected', async () => {
      const { group, items, host, fixture } = setup(ModelHost);
      layout(items());
      host.value.set('year');
      await fixture.whenStable();
      host.value.set(undefined);
      await fixture.whenStable();
      expect(thumbOf(group()).style.opacity).toBe('0');
    });

    it('measures again when the group is resized', async () => {
      const callbacks: (() => void)[] = [];
      const original = globalThis.ResizeObserver;
      globalThis.ResizeObserver = class {
        constructor(callback: () => void) {
          callbacks.push(callback);
        }
        observe(): void {
          /* the test calls the callback itself */
        }
        unobserve(): void {
          /* not needed */
        }
        disconnect(): void {
          /* not needed */
        }
      } as unknown as typeof ResizeObserver;
      try {
        const { group, items, host, fixture } = setup(ModelHost);
        host.value.set('quarter');
        await fixture.whenStable();
        layout(items(), 60);
        callbacks.forEach((callback) => callback());
        expect(thumbOf(group()).style.getPropertyValue('translate')).toBe('62px');
        expect(thumbOf(group()).style.width).toBe('60px');
      } finally {
        globalThis.ResizeObserver = original;
      }
    });

    it('measures again when only an option changes its size, e.g. when the web font arrives', async () => {
      const observed = new Set<Element>();
      let resized: () => void = () => undefined;
      const original = globalThis.ResizeObserver;
      globalThis.ResizeObserver = class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe(target: Element): void {
          expect(observed.has(target)).toBe(false); // observing twice reports again: an endless loop
          observed.add(target);
        }
        unobserve(target: Element): void {
          observed.delete(target);
        }
        disconnect(): void {
          observed.clear();
        }
      } as unknown as typeof ResizeObserver;
      try {
        const { group, items, host, fixture } = setup(ModelHost);
        host.value.set('quarter');
        await fixture.whenStable();
        expect([...observed]).toEqual(expect.arrayContaining([group(), ...items()]));
        layout(items(), 60);
        resized();
        resized();
        expect(thumbOf(group()).style.getPropertyValue('translate')).toBe('62px');
        fixture.destroy();
        expect(observed.size).toBe(0);
      } finally {
        globalThis.ResizeObserver = original;
      }
    });

    it('selects on release after sliding, not on the way', async () => {
      const { group, items, host, fixture } = setup(ModelHost);
      layout(items());
      pointer(items()[0]!, 'pointerdown', 50);
      pointer(group(), 'pointermove', 250);
      await fixture.whenStable();
      expect(group().classList).toContain('pn-slide-drag');
      expect(group().classList).toContain('pn-slide-press');
      expect(items()[2]?.classList).toContain('pn-slide-over');
      expect(thumbOf(group()).style.getPropertyValue('translate')).toBe('200px');
      expect(host.value()).toBe('month');
      pointer(group(), 'pointerup', 250);
      await fixture.whenStable();
      expect(host.value()).toBe('year');
      expect(group().classList).not.toContain('pn-slide-drag');
      expect(group().classList).not.toContain('pn-slide-press');
      expect(items()[2]?.classList).not.toContain('pn-slide-over');
      expect(thumbOf(group()).style.getPropertyValue('translate')).toBe('202px');
    });

    it('can slide while nothing is selected yet', async () => {
      const { group, items, host, fixture } = setup(ModelHost);
      host.value.set(undefined);
      await fixture.whenStable();
      layout(items());
      pointer(items()[0]!, 'pointerdown', 50);
      pointer(group(), 'pointermove', 150);
      expect(thumbOf(group()).style.opacity).toBe('1');
      pointer(group(), 'pointerup', 150);
      await fixture.whenStable();
      expect(host.value()).toBe('quarter');
    });

    it('stays inside the group with a little rubber band', () => {
      const { group, items } = setup(ModelHost);
      layout(items());
      pointer(items()[0]!, 'pointerdown', 50);
      pointer(group(), 'pointermove', 900);
      expect(thumbOf(group()).style.getPropertyValue('translate')).toBe('208px');
      pointer(group(), 'pointermove', -900);
      expect(thumbOf(group()).style.getPropertyValue('translate')).toBe('-4px');
    });

    it('ignores the click that follows a slide, the next tap counts again', async () => {
      const { group, items, host, fixture } = setup(ModelHost);
      layout(items());
      pointer(items()[0]!, 'pointerdown', 50);
      pointer(group(), 'pointermove', 250);
      pointer(group(), 'pointerup', 250);
      items()[0]?.click();
      await fixture.whenStable();
      expect(host.value()).toBe('year');
      await new Promise((resolve) => setTimeout(resolve));
      items()[0]?.click();
      await fixture.whenStable();
      expect(host.value()).toBe('month');
    });

    it('goes back to the selected option when the slide is cancelled', async () => {
      const { group, items, host, fixture } = setup(ModelHost);
      layout(items());
      pointer(items()[0]!, 'pointerdown', 50);
      pointer(group(), 'pointermove', 250);
      pointer(group(), 'pointercancel', 250);
      await fixture.whenStable();
      expect(host.value()).toBe('month');
      expect(thumbOf(group()).style.getPropertyValue('translate')).toBe('2px');
    });

    it('treats a movement below 8 px as a tap', () => {
      const { group, items } = setup(ModelHost);
      layout(items());
      pointer(items()[0]!, 'pointerdown', 50);
      pointer(group(), 'pointermove', 57);
      expect(group().classList).not.toContain('pn-slide-drag');
    });

    it('lifts the thumb only when the selected option is pressed', () => {
      const { group, items } = setup(ModelHost);
      pointer(items()[1]!, 'pointerdown', 150);
      expect(group().classList).not.toContain('pn-slide-press');
      pointer(group(), 'pointerup', 150);
      pointer(items()[0]!, 'pointerdown', 50);
      expect(group().classList).toContain('pn-slide-press');
    });

    it('does not slide with another mouse button or while disabled', async () => {
      const { group, items, host, fixture } = setup(FormHost);
      layout(items());
      pointer(items()[1]!, 'pointerdown', 150, { button: 2 });
      pointer(group(), 'pointermove', 250);
      expect(group().classList).not.toContain('pn-slide-drag');
      host.control.disable();
      await fixture.whenStable();
      pointer(group(), 'pointerdown', 150);
      pointer(group(), 'pointermove', 250);
      pointer(group(), 'pointerup', 250);
      expect(host.control.value).toBe('quarter');
    });

    it('drops a press whose release was never seen (mouse left the group)', async () => {
      const { group, items, host, fixture } = setup(ModelHost);
      layout(items());
      pointer(items()[0]!, 'pointerdown', 50);
      expect(group().classList).toContain('pn-slide-press');
      pointer(group(), 'pointermove', 250, { buttons: 0 });
      await fixture.whenStable();
      expect(group().classList).not.toContain('pn-slide-drag');
      expect(group().classList).not.toContain('pn-slide-press');
      pointer(group(), 'pointerup', 250);
      expect(host.value()).toBe('month');
    });

    it('lets only the first finger lead', async () => {
      const { group, items, host, fixture } = setup(ModelHost);
      layout(items());
      pointer(items()[0]!, 'pointerdown', 50);
      pointer(group(), 'pointermove', 250);
      pointer(items()[1]!, 'pointerdown', 150, { pointerId: 2 });
      pointer(group(), 'pointercancel', 150, { pointerId: 2 });
      pointer(group(), 'pointerup', 150, { pointerId: 2 });
      expect(group().classList).toContain('pn-slide-drag');
      pointer(group(), 'pointerup', 250);
      await fixture.whenStable();
      expect(host.value()).toBe('year');
      expect(thumbOf(group()).style.getPropertyValue('translate')).toBe('202px');
    });

    it('selects when the group itself loses the pointer, not when an option does', async () => {
      const { group, items, host, fixture } = setup(ModelHost);
      layout(items());
      pointer(items()[0]!, 'pointerdown', 50);
      pointer(group(), 'pointermove', 250);
      pointer(items()[0]!, 'lostpointercapture', 250);
      expect(host.value()).toBe('month');
      pointer(group(), 'lostpointercapture', 250);
      await fixture.whenStable();
      expect(host.value()).toBe('year');
    });

    it('captures the pointer so that sliding goes on outside the group', () => {
      const { group, items } = setup(ModelHost);
      layout(items());
      const captured: number[] = [];
      group().setPointerCapture = (id) => captured.push(id);
      pointer(items()[0]!, 'pointerdown', 50, { pointerId: 7 });
      pointer(group(), 'pointermove', 250, { pointerId: 7 });
      expect(captured).toEqual([7]);
    });

    it('stops sliding when the control is disabled on the way', async () => {
      const { group, items, host, fixture } = setup(FormHost);
      layout(items());
      pointer(items()[1]!, 'pointerdown', 150);
      pointer(group(), 'pointermove', 250);
      host.control.disable();
      await fixture.whenStable();
      pointer(group(), 'pointermove', 50);
      expect(group().classList).not.toContain('pn-slide-drag');
      expect(thumbOf(group()).style.getPropertyValue('translate')).toBe('102px');
      expect(host.control.value).toBe('quarter');
    });

    it('moves the focus along, so that the arrow keys go on from the new option', async () => {
      const { group, items, host, fixture, key } = setup(ModelHost);
      layout(items());
      items()[0]?.focus();
      pointer(items()[0]!, 'pointerdown', 50);
      pointer(group(), 'pointermove', 150);
      pointer(group(), 'pointerup', 150);
      await fixture.whenStable();
      expect(document.activeElement).toBe(items()[1]);
      await key(document.activeElement as HTMLElement, 'ArrowRight');
      expect(host.value()).toBe('year');
    });

    it('does not take the focus from elsewhere on the page', async () => {
      const { group, items, el, fixture } = setup(ModelHost);
      layout(items());
      const outside = el.querySelector('.outside') as HTMLButtonElement;
      outside.focus();
      pointer(items()[0]!, 'pointerdown', 50);
      pointer(group(), 'pointermove', 150);
      pointer(group(), 'pointerup', 150);
      await fixture.whenStable();
      expect(document.activeElement).toBe(outside);
    });

    it('stops listening when it is destroyed', () => {
      const { group, items, fixture } = setup(ModelHost);
      const bar = group();
      const item = items()[0]!;
      fixture.destroy();
      pointer(bar, 'pointermove', 250);
      let clicks = 0;
      bar.addEventListener('click', () => clicks++);
      bar.append(item);
      item.click();
      expect(clicks).toBe(1);
      expect(bar.classList).not.toContain('pn-slide-drag');
    });

    it('marks the form control dirty after sliding', async () => {
      const { group, items, host, fixture } = setup(FormHost);
      layout(items());
      pointer(items()[1]!, 'pointerdown', 150);
      pointer(group(), 'pointermove', 50);
      pointer(group(), 'pointerup', 50);
      await fixture.whenStable();
      expect(host.control.value).toBe('month');
      expect(host.control.dirty).toBe(true);
    });
  });

  it('leaves browser shortcuts with arrow keys alone, e.g. Alt+Left to go back', () => {
    const { items, host } = setup(ModelHost);
    for (const modifier of ['altKey', 'ctrlKey', 'metaKey']) {
      const event = new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        cancelable: true,
        [modifier]: true,
      });
      items()[0]?.dispatchEvent(event);
      expect([modifier, event.defaultPrevented, host.value()]).toEqual([modifier, false, 'month']);
    }
  });

  it('selects the first and last option with Home and End', async () => {
    const { items, key, host } = setup(ModelHost);
    await key(items()[0]!, 'End');
    expect(host.value()).toBe('year');
    expect(document.activeElement).toBe(items()[2]);
    await key(items()[2]!, 'Home');
    expect(host.value()).toBe('month');
    expect(document.activeElement).toBe(items()[0]);
  });
});
