import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import type { PnSelectOption } from '../select/select.component';
import { PnMultiSelect } from './multi-select.component';

const ACCOUNTS: PnSelectOption[] = [
  { value: 'giro', label: 'Giro' },
  { value: 'cash', label: 'Cash' },
  { value: 'depot', label: 'Depot' },
  { value: 'old', label: 'Old account', disabled: true },
];

@Component({
  imports: [PnMultiSelect],
  template: `<pn-multi-select
      id="accounts"
      [label]="label()"
      [aria-label]="ariaLabel()"
      [options]="options()"
      [placeholder]="placeholder()"
      [summary]="summary()"
      [resetLabel]="resetLabel()"
      [hint]="hint()"
      [error]="error()"
      [icon]="icon()"
      [disabled]="disabled()"
      [(value)]="value"
    />
    <button id="after">After</button>`,
})
class Host {
  readonly label = signal<string | undefined>('Accounts');
  readonly ariaLabel = signal<string | undefined>(undefined);
  readonly options = signal(ACCOUNTS);
  readonly placeholder = signal<string | undefined>(undefined);
  readonly summary = signal<((selected: PnSelectOption[]) => string) | undefined>(undefined);
  readonly resetLabel = signal<string | undefined>(undefined);
  readonly hint = signal<string | undefined>(undefined);
  readonly error = signal<string | undefined>(undefined);
  readonly icon = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  readonly value = signal<string[]>([]);
}

@Component({
  imports: [PnMultiSelect],
  template: `<pn-multi-select [options]="options" disabled>
    <svg pnIcon class="own"></svg>
  </pn-multi-select>`,
})
class StaticHost {
  readonly options = ACCOUNTS;
}

@Component({
  imports: [PnMultiSelect, ReactiveFormsModule],
  template: `<pn-multi-select [formControl]="control" [options]="options" label="Accounts" />`,
})
class FormHost {
  readonly options = ACCOUNTS;
  readonly control = new FormControl<string[] | null>(['cash']);
}

function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const root = fixture.nativeElement.querySelector('pn-multi-select') as HTMLElement;
  const trigger = root.querySelector<HTMLButtonElement>('button.pn-multi-trigger')!;
  const field = () => root.querySelector<HTMLElement>('.pn-field')!;
  const panel = () => root.querySelector<HTMLElement>('.pn-multi-panel');
  const boxes = () => Array.from(panel()?.querySelectorAll('input') ?? []);
  const reset = () => panel()!.querySelector<HTMLButtonElement>('.pn-multi-actions button')!;
  const settle = () => fixture.whenStable();
  const click = async (el: HTMLElement) => {
    el.click();
    await settle();
  };
  const update = async (change: (h: T) => void) => {
    change(fixture.componentInstance);
    await settle();
  };
  const text = () => trigger.textContent?.trim();
  const host = fixture.componentInstance;
  return { root, trigger, field, panel, boxes, reset, settle, click, update, text, host };
}

function press(el: Element, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  el.dispatchEvent(event);
  return event;
}

const checked = (boxes: HTMLInputElement[]) => boxes.map((b) => b.checked);

describe('PnMultiSelect', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  const initialLang = document.documentElement.lang;
  beforeEach(() => TestBed.inject(PnI18n).setLang('en'));
  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.lang = initialLang;
    document.body.innerHTML = '';
  });

  describe('field', () => {
    it('has the markup of Select with a button as the control', async () => {
      const { root, trigger, field, settle } = setup(Host);
      await settle();
      expect(Array.from(root.classList)).toEqual(['pn-multi']);
      expect(getComputedStyle(root).display).toBe('block');
      expect(Array.from(field().classList)).toEqual([
        'pn-field',
        'pn-field-select',
        'pn-field-multi',
        'pn-placeholder',
      ]);
      expect(trigger.type).toBe('button');
      expect(trigger.querySelector('.pn-multi-text')?.textContent).toBe('All');
      const paths = Array.from(field().querySelectorAll('path'), (p) => p.getAttribute('d'));
      expect(paths).toEqual([PN_ICON_PATHS['chevron-down']]);
      expect(field().lastElementChild?.querySelector('svg')?.getAttribute('width')).toBe('18');
    });

    it('is named by the label and its text, and gives the id to the button', async () => {
      const { root, trigger, settle } = setup(Host);
      await settle();
      const label = root.querySelector('.pn-field-label')!;
      expect(label.textContent).toBe('Accounts');
      expect(trigger.getAttribute('aria-labelledby')).toBe(`${label.id} accounts`);
      expect(document.querySelectorAll('#accounts')).toHaveLength(1);
      expect(trigger.id).toBe('accounts');
    });

    it('is named by aria-label and its text without a visible label', async () => {
      const { root, trigger, panel, click, update } = setup(Host);
      await update((h) => {
        h.label.set(undefined);
        h.ariaLabel.set('Accounts');
        h.value.set(['cash']);
      });
      expect(root.querySelector('.pn-field-label')).toBeNull();
      expect(trigger.hasAttribute('aria-labelledby')).toBe(false);
      expect(trigger.getAttribute('aria-label')).toBe('Accounts, Cash');
      expect(root.hasAttribute('aria-label')).toBe(false);
      await click(trigger);
      expect(panel()?.getAttribute('aria-label')).toBe('Accounts');
    });

    it('shows a built-in icon first', async () => {
      const { field, update } = setup(Host);
      await update((h) => h.icon.set('wallet'));
      expect(field().querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.wallet);
    });

    it('takes its own svg and the static attribute disabled', async () => {
      const { field, trigger, settle } = setup(StaticHost);
      await settle();
      expect(field().firstElementChild?.classList).toContain('own');
      expect(trigger.disabled).toBe(true);
    });

    it('shows the hint, and the error in its place', async () => {
      const { trigger, field, update } = setup(Host);
      const line = () => document.getElementById(trigger.getAttribute('aria-describedby') ?? '');
      expect(line()).toBeNull();
      await update((h) => h.hint.set('Counts towards the total'));
      expect(line()?.textContent?.trim()).toBe('Counts towards the total');
      await update((h) => h.error.set('Choose an account.'));
      expect(line()?.textContent?.trim()).toBe('Choose an account.');
      expect(line()?.classList).toContain('pn-field-hint-error');
      expect(field().classList).toContain('pn-field-error');
    });
  });

  describe('text', () => {
    it('shows the placeholder, one label, then the count', async () => {
      const { field, text, update } = setup(Host);
      await update((h) => h.placeholder.set('Any account'));
      expect(text()).toBe('Any account');
      await update((h) => h.value.set(['cash']));
      expect(text()).toBe('Cash');
      expect(field().classList).not.toContain('pn-placeholder');
      await update((h) => h.value.set(['cash', 'giro']));
      expect(text()).toBe('2 selected');
    });

    it('uses the summary from two values on, with the options in their order', async () => {
      const { text, update } = setup(Host);
      await update((h) => {
        h.summary.set((selected) => selected.map((o) => o.label).join(' + '));
        h.value.set(['cash']);
      });
      expect(text()).toBe('Cash');
      await update((h) => h.value.set(['depot', 'giro']));
      expect(text()).toBe('Giro + Depot');
    });

    it('ignores values without an option', async () => {
      const { text, update } = setup(Host);
      await update((h) => h.value.set(['gone']));
      expect(text()).toBe('All');
      await update((h) => h.value.set(['gone', 'cash']));
      expect(text()).toBe('Cash');
    });

    it('follows a language switch', async () => {
      const { trigger, reset, click, text, update } = setup(Host);
      await click(trigger);
      expect(text()).toBe('All');
      expect(reset().textContent?.trim()).toBe('Reset');
      await update(() => TestBed.inject(PnI18n).setLang('de'));
      expect(text()).toBe('Alle');
      expect(reset().textContent?.trim()).toBe('Zurücksetzen');
      await update((h) => h.value.set(['cash', 'giro']));
      expect(text()).toBe('2 ausgewählt');
      await update((h) => h.resetLabel.set('Alle Konten'));
      expect(reset().textContent?.trim()).toBe('Alle Konten');
    });
  });

  describe('opening and closing', () => {
    it('opens a glass panel with a checkbox for each option', async () => {
      const { trigger, field, panel, boxes, click, update } = setup(Host);
      await update((h) => h.value.set(['cash']));
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(trigger.hasAttribute('aria-controls')).toBe(false);
      expect(panel()).toBeNull();
      await click(trigger);
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(field().classList).toContain('pn-multi-open');
      const p = panel()!;
      expect(Array.from(p.classList)).toEqual([
        'pn-multi-panel',
        'pn-glass',
        'pn-glass-thick',
        'pn-float',
      ]);
      expect(trigger.getAttribute('aria-controls')).toBe(p.id);
      expect(checked(boxes())).toEqual([false, true, false, false]);
      expect(boxes().map((b) => b.disabled)).toEqual([false, false, false, true]);
      expect(
        Array.from(p.querySelectorAll('.pn-multi-list .pn-check'), (l) => l.textContent),
      ).toEqual(ACCOUNTS.map((o) => o.label));
    });

    it('is a named group of checkboxes, not a listbox without options', async () => {
      const { root, trigger, panel, click } = setup(Host);
      await click(trigger);
      expect(panel()?.getAttribute('role')).toBe('group');
      expect(panel()?.getAttribute('aria-labelledby')).toBe(
        root.querySelector('.pn-field-label')?.id,
      );
      expect(trigger.hasAttribute('aria-haspopup')).toBe(false);
    });

    it('opens and closes with a tap anywhere on the field and keeps the focus on the button', async () => {
      const { trigger, field, panel, click, settle } = setup(Host);
      const chevron = field().querySelector('svg')!; // an svg has no click()
      chevron.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await settle();
      expect(panel()).not.toBeNull();
      expect(document.activeElement).toBe(trigger);
      await click(field());
      expect(panel()).toBeNull();
    });

    it('closes on a press outside, not on one inside', async () => {
      const { trigger, panel, boxes, click, settle } = setup(Host);
      await click(trigger);
      boxes()[0]!.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      await settle();
      expect(panel()).not.toBeNull();
      document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      await settle();
      expect(panel()).toBeNull();
    });

    it('closes with Escape, takes the focus back and keeps the key from a surrounding sheet', async () => {
      const { trigger, panel, boxes, click, settle } = setup(Host);
      const outer = vi.fn();
      document.body.addEventListener('keydown', outer);
      await click(trigger);
      boxes()[1]!.focus();
      const event = press(boxes()[1]!, 'Escape');
      await settle();
      expect(panel()).toBeNull();
      expect(document.activeElement).toBe(trigger);
      expect(event.defaultPrevented).toBe(true);
      expect(outer).not.toHaveBeenCalled();
      press(trigger, 'Escape');
      expect(outer).toHaveBeenCalledTimes(1);
      document.body.removeEventListener('keydown', outer);
    });

    it('closes when the focus moves on, but not while it stays inside', async () => {
      const { trigger, panel, boxes, reset, click, settle, host } = setup(Host);
      host.value.set(['cash']);
      await click(trigger);
      trigger.focus();
      boxes()[0]!.focus();
      reset().focus();
      await settle();
      expect(panel()).not.toBeNull();
      document.getElementById('after')!.focus();
      await settle();
      expect(panel()).toBeNull();
    });

    it('does not open while disabled and closes when it becomes disabled', async () => {
      const { trigger, field, panel, click, update } = setup(Host);
      await click(trigger);
      await update((h) => h.disabled.set(true));
      expect(trigger.disabled).toBe(true);
      expect(panel()).toBeNull();
      await click(field());
      expect(panel()).toBeNull();
      await update((h) => h.disabled.set(false));
      expect(panel()).toBeNull();
    });

    it('removes its listeners with the component', async () => {
      const add = vi.spyOn(document, 'addEventListener');
      const remove = vi.spyOn(document, 'removeEventListener');
      const { trigger, click } = setup(Host);
      await click(trigger);
      const own = add.mock.calls.filter(([type]) => type === 'pointerdown' || type === 'keydown');
      expect(own.length).toBe(2);
      TestBed.resetTestingModule();
      for (const [type, listener] of own) {
        expect(remove.mock.calls.some((c) => c[0] === type && c[1] === listener)).toBe(true);
      }
    });
  });

  describe('choosing', () => {
    it('adds and removes values and stays open', async () => {
      const { trigger, boxes, panel, click, host } = setup(Host);
      await click(trigger);
      await click(boxes()[2]!);
      await click(boxes()[0]!);
      expect(host.value()).toEqual(['depot', 'giro']);
      await click(boxes()[2]!);
      expect(host.value()).toEqual(['giro']);
      expect(panel()).not.toBeNull();
    });

    it('does not change the array of the app', async () => {
      const { trigger, boxes, click, update } = setup(Host);
      const own = Object.freeze(['cash']) as string[];
      await update((h) => h.value.set(own));
      await click(trigger);
      await click(boxes()[0]!);
      expect(own).toEqual(['cash']);
    });

    it('resets to nothing and keeps the focus in the field', async () => {
      const { trigger, boxes, reset, panel, click, update, host } = setup(Host);
      await click(trigger);
      expect(reset().disabled).toBe(true);
      expect(Array.from(reset().classList)).toEqual(
        expect.arrayContaining(['pn-btn', 'pn-btn-tinted', 'pn-btn-sm', 'pn-btn-block']),
      );
      await update((h) => h.value.set(['cash', 'giro']));
      reset().focus();
      await click(reset());
      expect(host.value()).toEqual([]);
      expect(checked(boxes())).toEqual([false, false, false, false]);
      expect(panel()).not.toBeNull();
      expect(document.activeElement).toBe(trigger);
    });
  });

  describe('position', () => {
    /** The component is `top`–`bottom` at `left` with a width of 200; the panel is 300 wide. */
    function layout(box: { top: number; bottom: number; left: number }) {
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(300);
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: Element,
      ) {
        const sheet = this.classList.contains('pn-sheet');
        const r = sheet ? { top: 100, bottom: 500, left: 0 } : box;
        return { ...r, right: r.left + 200, width: 200 } as DOMRect;
      });
    }
    const listHeight = (panel: HTMLElement | null) =>
      panel?.querySelector<HTMLElement>('.pn-multi-list')?.style.maxHeight;

    it('opens below and lines up with the start when there is room', async () => {
      layout({ top: 10, bottom: 60, left: 20 });
      const { trigger, panel, click } = setup(Host);
      await click(trigger);
      expect(panel()?.className).not.toMatch(/pn-multi-(end|up)/);
      expect(listHeight(panel())).toBe('260px');
    });

    it('lines up with the end at the edge of the window', async () => {
      layout({ top: 10, bottom: 60, left: window.innerWidth - 250 });
      const { trigger, panel, click } = setup(Host);
      await click(trigger);
      expect(panel()?.classList).toContain('pn-multi-end');
    });

    it('opens upwards when there is more room, with a list that fits', async () => {
      layout({ top: 300, bottom: window.innerHeight - 50, left: 20 });
      const { trigger, panel, click } = setup(Host);
      await click(trigger);
      expect(panel()?.classList).toContain('pn-multi-up');
      expect(listHeight(panel())).toBe('204px'); // 300 − 16 distance − 80 for padding and Reset
    });

    it('measures up to the edge of a surrounding sheet', async () => {
      layout({ top: 150, bottom: 300, left: 20 });
      const { root, trigger, panel, click } = setup(Host);
      const sheet = document.createElement('div');
      sheet.className = 'pn-sheet';
      document.body.appendChild(sheet).appendChild(root.parentElement!);
      await click(trigger);
      expect(panel()?.classList).not.toContain('pn-multi-up');
      expect(listHeight(panel())).toBe('120px'); // 500 − 300 − 16 − 80 = 104, never below 120
    });

    it('does not open upwards beyond the top of a surrounding sheet', async () => {
      layout({ top: 260, bottom: 460, left: 20 });
      const { root, trigger, panel, click } = setup(Host);
      const sheet = document.createElement('div');
      sheet.className = 'pn-sheet';
      document.body.appendChild(sheet).appendChild(root.parentElement!);
      await click(trigger);
      expect(panel()?.classList).toContain('pn-multi-up');
      expect(listHeight(panel())).toBe('120px'); // 260 − 100 − 16 − 80 = 64, never below 120
    });
  });

  describe('forms', () => {
    it('takes the value of the control and reports user changes only', async () => {
      const { trigger, boxes, click, text, settle, host } = setup(FormHost);
      await settle();
      expect(text()).toBe('Cash');
      host.control.setValue(['giro']);
      await settle();
      expect(text()).toBe('Giro');
      expect(host.control.dirty).toBe(false);
      await click(trigger);
      await click(boxes()[1]!);
      expect(host.control.value).toEqual(['giro', 'cash']);
      expect(host.control.dirty).toBe(true);
    });

    it('treats null as nothing selected', async () => {
      const { text, settle, host } = setup(FormHost);
      host.control.reset();
      await settle();
      expect(text()).toBe('All');
    });

    it('shows the value the control was set back to', async () => {
      const { trigger, boxes, click, text, host } = setup(FormHost);
      const changes: (string[] | null)[] = [];
      host.control.valueChanges.subscribe((v) => {
        changes.push(v);
        if ((v?.length ?? 0) > 1) host.control.setValue(['cash']);
      });
      await click(trigger);
      await click(boxes()[0]!);
      // The choice and the answer of the app, nothing more from setting the checkbox back.
      expect(changes).toEqual([['cash', 'giro'], ['cash']]);
      expect(host.control.value).toEqual(['cash']);
      expect(checked(boxes())).toEqual([false, true, false, false]);
      expect(text()).toBe('Cash');
    });

    it('is touched when the focus leaves, not while the panel is in use', async () => {
      const { trigger, boxes, click, settle, host } = setup(FormHost);
      await click(trigger);
      trigger.blur(); // pressing a label moves the focus to nothing first
      boxes()[0]!.focus();
      expect(host.control.touched).toBe(false);
      document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      await settle();
      expect(host.control.touched).toBe(true);
    });

    it('is touched on blur of the closed field', async () => {
      const { trigger, host } = setup(FormHost);
      trigger.focus();
      expect(host.control.touched).toBe(false);
      trigger.blur();
      expect(host.control.touched).toBe(true);
    });

    it('is disabled through the control', async () => {
      const { trigger, settle, host } = setup(FormHost);
      host.control.disable();
      await settle();
      expect(trigger.disabled).toBe(true);
      host.control.enable();
      await settle();
      expect(trigger.disabled).toBe(false);
    });
  });
});
