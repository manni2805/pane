import { Component, computed, signal, viewChild, type TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnTabs, type PnTabsItem } from './tabs.component';

@Component({
  imports: [PnTabs],
  template: `<ng-template #rich><em>Rich bookings</em></ng-template>
    <pn-tabs class="app-own" [items]="items()" [(value)]="value" label="Sections" />
    <pn-tabs [items]="plain" label="Other sections" />
    <pn-tabs [items]="[]" label="Empty" />`,
})
class Host {
  readonly rich = viewChild<TemplateRef<unknown>>('rich');
  readonly value = signal<string | undefined>('overview');
  readonly documents = signal(0);
  readonly items = computed<PnTabsItem[]>(() => [
    { value: 'overview', label: 'Overview', icon: 'home', content: 'Plain overview' },
    { value: 'bookings', label: 'Bookings', badge: 12, content: this.rich() },
    { value: 'documents', label: 'Documents', badge: this.documents() },
  ]);
  readonly plain: PnTabsItem[] = [
    { value: 'a', label: 'A', content: 'first' },
    { value: 'b', label: 'B', content: 'second' },
  ];
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const all = Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('pn-tabs'),
  );
  const root = all[0]!;
  const tabs = (el = root) => Array.from(el.querySelectorAll<HTMLButtonElement>('[role=tab]'));
  const panel = (el = root) => el.querySelector<HTMLElement>('[role=tabpanel]');
  const update = async (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    await fixture.whenStable();
  };
  const key = async (target: HTMLElement, k: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    target.dispatchEvent(event);
    await fixture.whenStable();
    return event;
  };
  return { fixture, all, root, tabs, panel, update, key, host: fixture.componentInstance };
}

const selected = (tabs: HTMLElement[]) => tabs.map((t) => t.getAttribute('aria-selected'));

describe('PnTabs', () => {
  afterEach(() => (document.body.innerHTML = ''));

  describe('markup and ARIA', () => {
    it('is a block with a labelled tab list', () => {
      const { root } = setup();
      expect(Array.from(root.classList).sort()).toEqual(['app-own', 'pn-tabs']);
      expect(getComputedStyle(root).display).toBe('block');
      const list = root.querySelector('.pn-tabs-list');
      expect(list?.getAttribute('role')).toBe('tablist');
      expect(list?.getAttribute('aria-label')).toBe('Sections');
    });

    it('shows icon, label and badge, also a badge of 0', () => {
      const { tabs } = setup();
      expect(tabs().map((t) => t.querySelector('.pn-tabs-text')?.textContent)).toEqual([
        'Overview',
        'Bookings',
        'Documents',
      ]);
      expect(tabs().map((t) => t.querySelector('.pn-tabs-badge')?.textContent)).toEqual([
        undefined,
        '12',
        '0',
      ]);
      expect(tabs()[0]?.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.home);
      expect(tabs()[1]?.querySelector('svg')).toBeNull();
      expect(tabs().map((t) => [t.getAttribute('type'), t.className])).toEqual(
        Array(3).fill(['button', 'pn-tabs-tab']),
      );
    });

    it('reserves the width of the bold label with data-text', () => {
      const { tabs } = setup();
      const label = tabs()[0]?.querySelector('.pn-tabs-label');
      expect(label?.getAttribute('data-text')).toBe('Overview');
    });

    it('selects one tab, which is the only one in the tab order', async () => {
      const { tabs, update } = setup();
      expect(selected(tabs())).toEqual(['true', 'false', 'false']);
      expect(tabs().map((t) => t.tabIndex)).toEqual([0, -1, -1]);
      await update((h) => h.value.set('documents'));
      expect(selected(tabs())).toEqual(['false', 'false', 'true']);
      expect(tabs().map((t) => t.tabIndex)).toEqual([-1, -1, 0]);
    });

    it('selects the first tab without a value or for an unknown one', async () => {
      const { tabs, all, update } = setup();
      expect(selected(tabs(all[1]))).toEqual(['true', 'false']);
      await update((h) => h.value.set('gone'));
      expect(selected(tabs())).toEqual(['true', 'false', 'false']);
    });

    it('links tab and panel with ids that are unique on the page', () => {
      const { tabs, all, panel } = setup();
      expect(panel()?.getAttribute('aria-labelledby')).toBe(tabs()[0]?.id);
      expect(tabs()[0]?.getAttribute('aria-controls')).toBe(panel()?.id);
      expect(panel()?.tabIndex).toBe(0);
      const ids = all.flatMap((el) => tabs(el).map((t) => t.id));
      expect(ids.every(Boolean)).toBe(true);
      expect(new Set(ids).size).toBe(5);
    });

    it('controls only a panel that exists', () => {
      const { tabs } = setup();
      expect(tabs().map((t) => t.hasAttribute('aria-controls'))).toEqual([true, false, false]);
    });

    it('renders nothing but the empty list without items', () => {
      const { all, tabs, panel } = setup();
      expect(all[2]?.querySelector('.pn-tabs-list')).not.toBeNull();
      expect(tabs(all[2])).toEqual([]);
      expect(panel(all[2])).toBeNull();
    });
  });

  describe('panel', () => {
    it('shows a string, a template or nothing', async () => {
      const { panel, update } = setup();
      expect(panel()?.className).toBe('pn-tabs-panel');
      expect(panel()?.textContent?.trim()).toBe('Plain overview');
      await update((h) => h.value.set('bookings'));
      expect(panel()?.querySelector('em')?.textContent).toBe('Rich bookings');
      await update((h) => h.value.set('documents'));
      expect(panel()).toBeNull();
    });

    it('is a new element per tab, so that it animates in, and stays while the items change', async () => {
      const { panel, update } = setup();
      const first = panel();
      expect(first).not.toBeNull();
      await update((h) => h.documents.set(5));
      expect(panel()).toBe(first);
      await update((h) => h.value.set('bookings'));
      expect(panel()).not.toBe(first);
    });
  });

  it('switches on click and writes back through [(value)]', async () => {
    const { tabs, host, update } = setup();
    await update(() => tabs()[1]?.click());
    expect(host.value()).toBe('bookings');
    expect(selected(tabs())).toEqual(['false', 'true', 'false']);
  });

  it('scrolls a half-hidden tab fully into the strip', async () => {
    const { tabs, update } = setup();
    const calls: unknown[] = [];
    tabs()[1]!.scrollIntoView = (options) => void calls.push(options);
    await update(() => tabs()[1]?.click());
    expect(calls).toEqual([{ block: 'nearest', inline: 'nearest' }]);
  });

  describe('keyboard', () => {
    it('moves selection and focus with the arrows and wraps around', async () => {
      const { tabs, key, host } = setup();
      const event = await key(tabs()[0]!, 'ArrowRight');
      expect(event.defaultPrevented).toBe(true);
      expect(host.value()).toBe('bookings');
      expect(document.activeElement).toBe(tabs()[1]);
      await key(tabs()[1]!, 'ArrowLeft');
      await key(tabs()[0]!, 'ArrowLeft');
      expect(host.value()).toBe('documents');
      expect(document.activeElement).toBe(tabs()[2]);
      await key(tabs()[2]!, 'ArrowRight');
      expect(host.value()).toBe('overview');
    });

    it('goes to the first and last tab with Home and End', async () => {
      const { tabs, key, host } = setup();
      await key(tabs()[0]!, 'End');
      expect(host.value()).toBe('documents');
      await key(tabs()[2]!, 'Home');
      expect(host.value()).toBe('overview');
      expect(document.activeElement).toBe(tabs()[0]);
    });

    it('leaves other keys and browser shortcuts alone', async () => {
      const { tabs, key, host } = setup();
      expect((await key(tabs()[0]!, 'ArrowDown')).defaultPrevented).toBe(false);
      for (const init of [{ altKey: true }, { ctrlKey: true }, { metaKey: true }]) {
        expect((await key(tabs()[0]!, 'ArrowRight', init)).defaultPrevented).toBe(false);
      }
      expect(host.value()).toBe('overview');
    });
  });

  describe('underline', () => {
    /** jsdom has no layout: tabs of `width` px next to each other with 12 px padding. */
    function layout(tabs: HTMLElement[], width = 100) {
      tabs.forEach((tab, i) => {
        tab.style.paddingLeft = '12px';
        Object.defineProperty(tab, 'offsetWidth', { configurable: true, value: width });
        Object.defineProperty(tab, 'offsetLeft', { configurable: true, value: i * width });
      });
    }

    it('follows the selected tab inside its padding', async () => {
      const { root, tabs, update } = setup();
      layout(tabs());
      await update((h) => h.value.set('documents'));
      const line = root.querySelector<HTMLElement>('.pn-tabs-list > .pn-tabs-ind');
      expect(line?.getAttribute('aria-hidden')).toBe('true');
      expect(line?.classList).toContain('pn-tabs-ind-on');
      expect(line?.classList).not.toContain('pn-tabs-ind-snap');
      expect(line?.style.left).toBe('212px');
      expect(line?.style.width).toBe('76px');
    });

    it('measures again when a tab changes its size (window, web font), until it is destroyed', async () => {
      const callbacks: (() => void)[] = [];
      const active = new Set<unknown>();
      const observed: Element[] = [];
      const original = globalThis.ResizeObserver;
      globalThis.ResizeObserver = class {
        constructor(callback: () => void) {
          callbacks.push(callback);
          active.add(this);
        }
        observe(el: Element): void {
          observed.push(el);
        }
        unobserve(): void {
          /* not needed */
        }
        disconnect(): void {
          active.delete(this);
        }
      } as unknown as typeof ResizeObserver;
      try {
        const { fixture, root, tabs, update } = setup();
        await update((h) => h.value.set('bookings'));
        layout(tabs(), 60);
        callbacks.forEach((callback) => callback());
        expect(observed).toContain(tabs()[1]);
        expect(root.querySelector<HTMLElement>('.pn-tabs-ind')?.style.left).toBe('72px');
        expect(active.size).toBeGreaterThan(0);
        fixture.destroy();
        expect(active.size).toBe(0);
      } finally {
        globalThis.ResizeObserver = original;
      }
    });
  });
});
