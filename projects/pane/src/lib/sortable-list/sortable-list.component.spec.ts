import { Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnSortableList, type PnSortMove } from './sortable-list.component';
import { PnSortableRow } from './sortable-row.component';

@Component({
  imports: [PnSortableList, PnSortableRow],
  template: `<pn-sortable-list header="Sections" [disabled]="disabled()" (moved)="move($event)">
    @for (name of names(); track name) {
      <pn-sortable-row [title]="name" subtitle="On the start page" icon="home">
        <span pnValue>Shown</span>
      </pn-sortable-row>
    }
  </pn-sortable-list>`,
})
class Host {
  readonly names = signal(['Figures', 'Goals', 'Payments', 'Accounts']);
  readonly disabled = signal(false);
  readonly moves: PnSortMove[] = [];
  readonly i18n = inject(PnI18n);
  /** What the app does with a move; `false` leaves the order as it is. */
  accept = true;

  move(move: PnSortMove): void {
    this.moves.push(move);
    if (!this.accept) return;
    this.names.update((names) => {
      const next = [...names];
      next.splice(move.to, 0, ...next.splice(move.from, 1));
      return next;
    });
  }
}

async function setup(names?: string[]) {
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  host.i18n.setLang('en');
  if (names) host.names.set(names);
  const el = fixture.nativeElement as HTMLElement;
  document.body.append(el);
  await fixture.whenStable();
  const list = () => el.querySelector<HTMLElement>('pn-sortable-list')!;
  const titles = () =>
    Array.from(el.querySelectorAll('.pn-row-title')).map((t) => t.textContent!.trim());
  const handles = () => Array.from(el.querySelectorAll<HTMLButtonElement>('.pn-sort-handle'));
  const handle = (title: string) => handles()[titles().indexOf(title)]!;
  const status = () => el.querySelector('.pn-sort-status')!.textContent!.trim();
  const key = async (title: string, k: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    handle(title).dispatchEvent(event);
    await fixture.whenStable();
    return event;
  };
  const entries = () =>
    Array.from(document.querySelectorAll<HTMLButtonElement>('.pn-layer-menu .pn-menu-item'));
  return { fixture, host, el, list, titles, handles, handle, status, key, entries };
}

describe('PnSortableList', () => {
  const initialLang = document.documentElement.lang;
  afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.lang = initialLang;
  });

  describe('markup', () => {
    it('is a list with the classes of pn-list and its rows as list items', async () => {
      const { list } = await setup();
      expect(list().classList).toContain('pn-list');
      expect(list().querySelector('.pn-list-head')!.textContent).toBe('Sections');
      const items = list().querySelectorAll('.pn-list-body[role="list"] > [role="listitem"]');
      expect(items).toHaveLength(4);
      expect(items[0]!.classList).toContain('pn-row-item');
      expect(items[0]!.hasAttribute('title')).toBe(false);
      expect(items[0]!.querySelector('.pn-row-sub')!.textContent).toBe('On the start page');
      expect(items[0]!.querySelector('.pn-row-value')!.textContent).toBe('Shown');
      expect(items[0]!.querySelector('.pn-row-icon svg')).not.toBeNull();
    });

    it('ends every row with a button named after it, in de and en', async () => {
      const { host, fixture, handles, el } = await setup();
      expect(handles().map((h) => h.getAttribute('aria-label'))).toEqual([
        'Move Figures',
        'Move Goals',
        'Move Payments',
        'Move Accounts',
      ]);
      for (const handle of handles()) {
        expect(handle.localName).toBe('button');
        expect(handle.type).toBe('button');
        expect(handle.getAttribute('aria-keyshortcuts')).toBe('ArrowUp ArrowDown Home End');
      }
      expect(el.querySelector('.pn-row')!.lastElementChild).toBe(handles()[0]);
      host.i18n.setLang('de');
      await fixture.whenStable();
      expect(handles()[0]!.getAttribute('aria-label')).toBe('Figures verschieben');
    });

    it('leaves scrolling to the row and takes it only from the handle', async () => {
      const { handles, el } = await setup();
      expect(getComputedStyle(handles()[0]!).touchAction).toBe('none');
      expect(getComputedStyle(el.querySelector('.pn-row')!).touchAction).not.toBe('none');
    });

    it('has no handle while there is nothing to reorder', async () => {
      const { host, fixture, handles } = await setup(['Figures']);
      expect(handles()).toHaveLength(0);
      host.names.set(['Figures', 'Goals']);
      await fixture.whenStable();
      expect(handles()).toHaveLength(2);
    });
  });

  describe('keyboard', () => {
    it('moves the row with the arrow keys and reports from and to', async () => {
      const { host, key, titles } = await setup();
      const event = await key('Goals', 'ArrowDown');
      expect(event.defaultPrevented).toBe(true);
      expect(host.moves).toEqual([{ from: 1, to: 2 }]);
      expect(titles()).toEqual(['Figures', 'Payments', 'Goals', 'Accounts']);
      await key('Goals', 'ArrowUp');
      expect(host.moves.at(-1)).toEqual({ from: 2, to: 1 });
      expect(titles()).toEqual(['Figures', 'Goals', 'Payments', 'Accounts']);
    });

    it('moves the row to the ends with Home and End', async () => {
      const { key, titles } = await setup();
      await key('Goals', 'End');
      expect(titles()).toEqual(['Figures', 'Payments', 'Accounts', 'Goals']);
      await key('Goals', 'Home');
      expect(titles()).toEqual(['Goals', 'Figures', 'Payments', 'Accounts']);
    });

    it.each(['ArrowDown', 'ArrowUp', 'Home', 'End'])(
      'keeps the focus on the handle of the row moved with %s',
      async (k) => {
        const { handle, key } = await setup();
        handle('Goals').focus();
        await key('Goals', k);
        expect(document.activeElement).toBe(handle('Goals'));
      },
    );

    it('does nothing at the ends, but does not scroll the page either', async () => {
      const { host, key, status } = await setup();
      expect((await key('Figures', 'ArrowUp')).defaultPrevented).toBe(true);
      await key('Accounts', 'ArrowDown');
      expect(host.moves).toEqual([]);
      expect(status()).toBe('');
    });

    it('leaves other keys and key combinations alone', async () => {
      const { host, key } = await setup();
      expect((await key('Goals', 'a')).defaultPrevented).toBe(false);
      expect((await key('Goals', 'ArrowDown', { altKey: true })).defaultPrevented).toBe(false);
      expect((await key('Goals', 'End', { ctrlKey: true })).defaultPrevented).toBe(false);
      expect(host.moves).toEqual([]);
    });
  });

  describe('announcement', () => {
    it('says where the row is now, in en and de', async () => {
      const { host, key, status, el } = await setup();
      expect(el.querySelector('.pn-sort-status')!.getAttribute('aria-live')).toBe('polite');
      await key('Goals', 'ArrowDown');
      expect(status()).toBe('Goals, position 3 of 4');
      host.i18n.setLang('de');
      await key('Goals', 'Home');
      expect(status()).toBe('Goals, Position 1 von 4');
    });

    it('announces the same move again after the app has reset the order', async () => {
      const { host, fixture, key, el } = await setup();
      await key('Goals', 'ArrowDown');
      const first = el.querySelector('.pn-sort-status')!.firstElementChild;
      host.names.set(['Figures', 'Goals', 'Payments', 'Accounts']);
      await fixture.whenStable();
      await key('Goals', 'ArrowDown');
      expect(el.querySelector('.pn-sort-status')!.firstElementChild).not.toBe(first);
    });

    it('stays silent when the app does not take the move', async () => {
      const { host, key, status, titles } = await setup();
      host.accept = false;
      await key('Goals', 'ArrowDown');
      expect(host.moves).toHaveLength(1);
      expect(titles()).toEqual(['Figures', 'Goals', 'Payments', 'Accounts']);
      expect(status()).toBe('');
    });
  });

  describe('menu of the handle', () => {
    it('opens with a click and moves the row without dragging', async () => {
      const { fixture, handle, entries, titles, status } = await setup();
      expect(handle('Goals').getAttribute('aria-haspopup')).toBe('menu');
      expect(handle('Goals').getAttribute('aria-expanded')).toBe('false');
      handle('Goals').focus();
      handle('Goals').click();
      await fixture.whenStable();
      expect(handle('Goals').getAttribute('aria-expanded')).toBe('true');
      expect(document.querySelector('.pn-layer-menu [role="menu"]')!.ariaLabel).toBe('Move Goals');
      expect(entries().map((e) => e.textContent!.trim())).toEqual([
        'Move up',
        'Move down',
        'Move to the top',
        'Move to the bottom',
      ]);
      entries()[3]!.click();
      await fixture.whenStable();
      expect(titles()).toEqual(['Figures', 'Payments', 'Accounts', 'Goals']);
      expect(status()).toBe('Goals, position 4 of 4');
      expect(handle('Goals').getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(handle('Goals'));
    });

    it('disables what the first and the last row cannot do', async () => {
      const { fixture, handle, entries } = await setup();
      handle('Figures').click();
      await fixture.whenStable();
      expect(entries().map((e) => e.disabled)).toEqual([true, false, true, false]);
    });

    it('offers only up and down for two rows', async () => {
      const { fixture, handle, entries } = await setup(['Figures', 'Goals']);
      handle('Goals').click();
      await fixture.whenStable();
      expect(entries()).toHaveLength(2);
    });

    it('closes when its row goes away', async () => {
      const { host, fixture, handle } = await setup();
      handle('Goals').click();
      await fixture.whenStable();
      host.names.set(['Figures', 'Payments', 'Accounts']);
      await fixture.whenStable();
      expect(document.querySelector('.pn-layer-menu.pn-layer-in')).toBeNull();
    });
  });

  it('disabled: the handles stay as disabled buttons and nothing moves', async () => {
    const { host, fixture, handles, handle, key, entries } = await setup();
    host.disabled.set(true);
    await fixture.whenStable();
    expect(handles().map((h) => h.disabled)).toEqual([true, true, true, true]);
    await key('Goals', 'ArrowDown');
    handle('Goals').click();
    await fixture.whenStable();
    expect(host.moves).toEqual([]);
    expect(entries()).toHaveLength(0);
  });
});
