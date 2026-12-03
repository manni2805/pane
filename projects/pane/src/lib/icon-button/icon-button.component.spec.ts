import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIconGroup } from '../icon-group/icon-group.component';
import { PnIconButton } from './icon-button.component';

@Component({
  imports: [PnIconButton, PnIconGroup],
  template: `<button
      pnIconButton
      class="app-own"
      icon="bell"
      label="Notifications"
      [variant]="variant()"
      [material]="material()"
      [badge]="badge()"
      [badgeLabel]="badgeLabel()"
      [disabled]="disabled()"
      (click)="clicks = clicks + 1"
    ></button>
    <form (submit)="$event.preventDefault(); submits = submits + 1">
      <button pnIconButton label="Custom"><svg pnIcon class="custom"></svg></button>
      <button pnIconButton type="submit" icon="check" label="Send"></button>
    </form>
    <pn-icon-group label="Actions" material="thick">
      <button pnIconButton variant="plain" icon="search" label="Search"></button>
    </pn-icon-group>`,
})
class Host {
  readonly variant = signal<'glass' | 'accent' | 'plain'>('glass');
  readonly material = signal<'thin' | 'regular' | 'thick' | undefined>(undefined);
  readonly badge = signal<number | string | undefined>(undefined);
  readonly badgeLabel = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  clicks = 0;
  submits = 0;
}

function render() {
  TestBed.inject(PnI18n).setLang('en');
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const buttons = Array.from(el.querySelectorAll('button'));
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { fixture, el, buttons, button: buttons[0]!, update, host: fixture.componentInstance };
}

describe('PnIconButton', () => {
  const initialLang = document.documentElement.lang;
  afterEach(() => (document.documentElement.lang = initialLang));

  it('is a thin glass button with a decorative 20 px icon and the label as name', () => {
    const { button } = render();
    expect(Array.from(button.classList).sort()).toEqual([
      'app-own',
      'pn-glass',
      'pn-glass-thin',
      'pn-icbtn',
    ]);
    expect(button.getAttribute('aria-label')).toBe('Notifications');
    expect(button.querySelector('svg')?.getAttribute('width')).toBe('20');
    expect(button.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(button.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.bell);
  });

  it('takes the variants accent and plain, and another material for glass', () => {
    const { button, update } = render();
    update((h) => h.material.set('thick'));
    expect(button.classList).toContain('pn-glass-thick');
    update((h) => h.variant.set('accent'));
    expect(button.classList).toContain('pn-icbtn-accent');
    expect(button.classList).not.toContain('pn-glass');
    update((h) => h.variant.set('plain'));
    expect(button.classList).toContain('pn-icbtn-plain');
  });

  it('shows the counter as a number and adds it to the name', () => {
    const { button, update } = render();
    expect(button.querySelector('.pn-count')).toBeNull();
    update((h) => h.badge.set(12));
    expect(button.querySelector('.pn-count')?.textContent).toBe('9+');
    expect(button.querySelector('.pn-count')?.getAttribute('aria-hidden')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Notifications, 9+ new');
    update(() => TestBed.inject(PnI18n).setLang('de'));
    expect(button.getAttribute('aria-label')).toBe('Notifications, 9+ neu');
    update((h) => h.badgeLabel.set('9+ unread'));
    expect(button.getAttribute('aria-label')).toBe('Notifications, 9+ unread');
    update((h) => h.badge.set(0));
    expect(button.getAttribute('aria-label')).toBe('Notifications');
  });

  it('re-creates the counter for every new number, so that its animation replays', () => {
    const { button, update } = render();
    update((h) => h.badge.set(3));
    const first = button.querySelector('.pn-count');
    update((h) => h.disabled.set(true));
    expect(button.querySelector('.pn-count')).toBe(first);
    update((h) => h.badge.set(4));
    expect(button.querySelector('.pn-count')).not.toBe(first);
    expect(button.querySelectorAll('.pn-count')).toHaveLength(1);
  });

  it('is type="button" unless the template says otherwise', () => {
    const { buttons, host } = render();
    buttons[1]?.click();
    expect(host.submits).toBe(0);
    buttons[2]?.click();
    expect(host.submits).toBe(1);
  });

  it('takes a custom svg through the pnIcon slot', () => {
    const { buttons } = render();
    expect(buttons[1]?.querySelector('svg.custom')).not.toBeNull();
    expect(buttons[1]?.querySelector('pn-icon')).toBeNull();
  });

  it('is clickable, and not while disabled', () => {
    const { button, update, host } = render();
    button.click();
    update((h) => h.disabled.set(true));
    button.click();
    expect(host.clicks).toBe(1);
  });
});

describe('PnIconGroup', () => {
  it('is a labelled group in one glass capsule', () => {
    const { el } = render();
    const group = el.querySelector('pn-icon-group') as HTMLElement;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Actions');
    expect(Array.from(group.classList).sort()).toEqual([
      'pn-glass',
      'pn-glass-thick',
      'pn-icgroup',
    ]);
    expect(group.querySelectorAll('button.pn-icbtn-plain')).toHaveLength(1);
  });
});
