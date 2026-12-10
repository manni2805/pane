import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnListRow } from './list-row.component';

@Component({
  imports: [PnListRow],
  template: `<pn-list-row
      class="plain"
      title="Account"
      [subtitle]="subtitle()"
      [icon]="icon()"
      [iconColor]="iconColor()"
      [chevron]="chevron()"
      [selected]="selected()"
      [disabled]="disabled()"
    />
    <pn-list-row
      class="clickable"
      title="Weekly"
      [disabled]="disabled()"
      (click)="clicked($event)"
    />
    <pn-list-row class="off" title="Other household" chevron disabled />
    <pn-list-row class="slots">
      <svg pnIcon class="custom" viewBox="0 0 24 24"><path d="M1 1h2" /></svg>
      <b pnTitle>Rich title</b>
      <i pnSubtitle>Rich subtitle</i>
      <span pnValue>42</span>
      <input pnTrailing type="checkbox" aria-label="On" />
    </pn-list-row>`,
})
class Host {
  readonly subtitle = signal<string | undefined>(undefined);
  readonly icon = signal<string | undefined>(undefined);
  readonly iconColor = signal<'accent' | 'success' | 'warning' | 'danger' | undefined>(undefined);
  readonly chevron = signal<boolean | string>(false);
  readonly selected = signal<boolean | string>(false);
  readonly disabled = signal<boolean | string>(false);
  readonly events: Event[] = [];
  clicked(event: MouseEvent): void {
    this.events.push(event);
  }
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const query = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { query, update, host: fixture.componentInstance };
}

const shown = (el: Element) => getComputedStyle(el).display !== 'none';

describe('PnListRow', () => {
  describe('structure', () => {
    it('is a list item with a static row: no button, no chevron, nothing selected', () => {
      const { query } = render();
      const item = query('.plain');
      expect(item.classList).toContain('pn-row-item');
      expect(item.getAttribute('role')).toBe('listitem');
      expect(getComputedStyle(item).display).toBe('block');
      const row = item.firstElementChild!;
      expect(row.tagName).toBe('DIV');
      expect(row.className).toBe('pn-row');
      expect(row.hasAttribute('aria-current')).toBe(false);
      expect(row.querySelector('.pn-row-chev')).toBeNull();
      expect(row.querySelector('.pn-row-text > .pn-row-title')?.textContent).toBe('Account');
    });

    it('does not leave a native tooltip behind for the title input', () => {
      expect(render().query('.plain').hasAttribute('title')).toBe(false);
    });

    it('takes no room for missing parts', () => {
      const { query } = render();
      for (const part of ['.pn-row-icon', '.pn-row-sub', '.pn-row-value'])
        expect(shown(query(`.plain ${part}`))).toBe(false);
    });

    it('shows the subtitle and removes it again', () => {
      const { query, update } = render();
      update((h) => h.subtitle.set('Name, e-mail'));
      expect(query('.plain .pn-row-sub').textContent).toBe('Name, e-mail');
      expect(shown(query('.plain .pn-row-sub'))).toBe(true);
      update((h) => h.subtitle.set(undefined));
      expect(shown(query('.plain .pn-row-sub'))).toBe(false);
    });

    it('takes every part from its slot, in the order of the reference', () => {
      const { query } = render();
      const row = query('.slots > .pn-row');
      expect(row.querySelector('.pn-row-icon > svg.custom')).not.toBeNull();
      expect(row.querySelector('.pn-row-title > b')?.textContent).toBe('Rich title');
      expect(row.querySelector('.pn-row-sub > i')?.textContent).toBe('Rich subtitle');
      expect(row.querySelector('.pn-row-value > span')?.textContent).toBe('42');
      expect(Array.from(row.children).map((c) => c.className || c.tagName)).toEqual([
        'pn-row-icon',
        'pn-row-text',
        'pn-row-value',
        'INPUT',
      ]);
      expect(Array.from(row.children).every(shown)).toBe(true);
    });
  });

  describe('icon', () => {
    it('shows an 18 px decorative icon on the accent tint', () => {
      const { query, update } = render();
      update((h) => h.icon.set('bell'));
      const tile = query('.plain .pn-row-icon');
      const svg = tile.querySelector('svg')!;
      expect(shown(tile)).toBe(true);
      expect(svg.getAttribute('width')).toBe('18');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.bell);
      expect(tile.style.background).toBe('');
    });

    it('fills the tile with iconColor and draws in on-accent', () => {
      const { query, update } = render();
      update((h) => {
        h.icon.set('bell');
        h.iconColor.set('success');
      });
      const tile = query('.plain .pn-row-icon');
      expect(tile.style.background).toBe('var(--success)');
      expect(tile.style.color).toBe('var(--on-accent)');
    });

    it('starts the separator after the icon, also after a custom one', () => {
      const { query, update } = render();
      const inset = (row: string) =>
        getComputedStyle(query(`${row} > .pn-row`)).getPropertyValue('--pn-inset');
      expect(inset('.plain')).toBe('');
      expect(inset('.slots')).toBe('58px');
      update((h) => h.icon.set('bell'));
      expect(inset('.plain')).toBe('58px');
    });
  });

  describe('as a button', () => {
    it('is a native button with a chevron', () => {
      const { query, update } = render();
      update((h) => h.chevron.set(''));
      const button = query('.plain > .pn-row') as HTMLButtonElement;
      expect(button.tagName).toBe('BUTTON');
      expect(button.type).toBe('button');
      expect(button.lastElementChild?.getAttribute('class')).toBe('pn-row-chev');
      expect(button.lastElementChild?.getAttribute('aria-hidden')).toBe('true');
      expect(button.querySelector('.pn-row-title')?.textContent).toBe('Account');
      update((h) => h.chevron.set(false));
      expect(query('.plain > .pn-row').tagName).toBe('DIV');
      expect(query('.plain .pn-row-title').textContent).toBe('Account');
    });

    it('is a focusable native button without a chevron when the app listens to click', () => {
      const button = render().query('.clickable > .pn-row') as HTMLButtonElement;
      expect(button.tagName).toBe('BUTTON');
      expect(button.querySelector('.pn-row-chev')).toBeNull();
      button.focus();
      expect(document.activeElement).toBe(button);
    });

    it('reports one native click per click', () => {
      const { query, host } = render();
      (query('.clickable > .pn-row') as HTMLButtonElement).click();
      expect(host.events).toHaveLength(1);
      expect(host.events[0]).toBeInstanceOf(MouseEvent);
    });

    it('stays a list item without a tab stop of its own', () => {
      const item = render().query('.clickable');
      expect(item.getAttribute('role')).toBe('listitem');
      expect(item.hasAttribute('tabindex')).toBe(false);
    });
  });

  it('marks the selected row for eyes and screen readers', () => {
    const { query, update } = render();
    update((h) => h.selected.set(true));
    const row = query('.plain > .pn-row');
    expect(row.classList).toContain('pn-row-selected');
    expect(row.getAttribute('aria-current')).toBe('true');
    update((h) => h.chevron.set(true));
    expect(query('.plain > button').classList).toContain('pn-row-selected');
    expect(query('.plain > button').getAttribute('aria-current')).toBe('true');
  });

  describe('disabled', () => {
    it('fades a static row, keeps it readable and marks it as unavailable', () => {
      const { query, update } = render();
      update((h) => h.disabled.set(true));
      const item = query('.plain');
      const row = item.firstElementChild as HTMLElement;
      expect(item.classList).toContain('pn-row-item-disabled');
      expect(getComputedStyle(item).pointerEvents).toBe('none');
      // The fade (opacity-disabled) sits in the same rule; jsdom does not resolve var(), so the cursor stands in.
      expect(getComputedStyle(row).cursor).toBe('default');
      expect(row.getAttribute('aria-disabled')).toBe('true');
      expect(row.querySelector('.pn-row-title')?.textContent).toBe('Account');
      expect(item.getAttribute('role')).toBe('listitem');
    });

    it('takes no focus and no click as a button', () => {
      const { query, update, host } = render();
      update((h) => h.disabled.set(true));
      const button = query('.clickable > .pn-row') as HTMLButtonElement;
      expect(button.tagName).toBe('BUTTON');
      expect(button.disabled).toBe(true);
      expect(button.getAttribute('aria-disabled')).toBe('true');
      button.focus();
      expect(document.activeElement).not.toBe(button);
      button.click();
      expect(host.events).toHaveLength(0);
    });

    it('accepts disabled as a plain attribute and keeps the chevron', () => {
      const item = render().query('.off');
      const button = item.firstElementChild as HTMLButtonElement;
      expect(item.classList).toContain('pn-row-item-disabled');
      expect(button.disabled).toBe(true);
      expect(button.querySelector('.pn-row-chev')).not.toBeNull();
    });

    it('becomes available again', () => {
      const { query, update, host } = render();
      update((h) => h.disabled.set(true));
      update((h) => h.disabled.set(false));
      const item = query('.clickable');
      const button = item.firstElementChild as HTMLButtonElement;
      expect(item.classList).not.toContain('pn-row-item-disabled');
      expect(button.disabled).toBe(false);
      expect(button.hasAttribute('aria-disabled')).toBe(false);
      expect(query('.plain > .pn-row').hasAttribute('aria-disabled')).toBe(false);
      button.click();
      expect(host.events).toHaveLength(1);
    });
  });
});
