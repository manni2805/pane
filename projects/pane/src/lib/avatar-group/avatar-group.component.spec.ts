import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnAvatar } from '../avatar/avatar.component';
import { PnI18n } from '../i18n/pn-i18n';
import { PnAvatarGroup } from './avatar-group.component';

@Component({
  imports: [PnAvatar, PnAvatarGroup],
  template: `<pn-avatar-group [max]="max()" [size]="size()" [label]="label()">
      @for (name of names(); track name) {
        <pn-avatar [name]="name" />
      }
    </pn-avatar-group>
    <pn-avatar-group class="bare">
      <pn-avatar name="A" /><pn-avatar name="B" /><pn-avatar name="C" /><pn-avatar name="D" />
      <pn-avatar name="E" />
    </pn-avatar-group>`,
})
class Host {
  readonly names = signal(['One', 'Two', 'Three', 'Four', 'Five', 'Six']);
  readonly max = signal<number | string>(4);
  readonly size = signal<'sm' | 'md' | 'lg'>('md');
  readonly label = signal<string | undefined>(undefined);
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const group = fixture.nativeElement.querySelector('pn-avatar-group') as HTMLElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  const visible = (root: HTMLElement = group) =>
    Array.from(root.querySelectorAll('pn-avatar'))
      .filter((a) => getComputedStyle(a).display !== 'none')
      .map((a) => a.getAttribute('aria-label'));
  const more = () => group.querySelector('.pn-avatar-more');
  return { fixture, group, update, visible, more };
}

describe('PnAvatarGroup', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  const initialLang = document.documentElement.lang;
  afterEach(() => (document.documentElement.lang = initialLang));

  it('is a group with an optional label', () => {
    const { group, update } = render();
    expect(group.classList).toContain('pn-avatar-group');
    expect(group.getAttribute('role')).toBe('group');
    expect(group.hasAttribute('aria-label')).toBe(false);
    update((h) => h.label.set('Participants'));
    expect(group.getAttribute('aria-label')).toBe('Participants');
  });

  it('shows four avatars by default and sums up the rest', () => {
    const { fixture, visible } = render();
    const bare = fixture.nativeElement.querySelector('.bare') as HTMLElement;
    expect(visible(bare)).toEqual(['A', 'B', 'C', 'D']);
    expect(bare.lastElementChild?.textContent).toBe('+1');
  });

  it('follows max, also as an attribute string, and the number of avatars', () => {
    const { update, visible, more } = render();
    expect(visible()).toEqual(['One', 'Two', 'Three', 'Four']);
    expect(more()?.textContent).toBe('+2');
    update((h) => h.max.set('2'));
    expect(visible()).toEqual(['One', 'Two']);
    expect(more()?.textContent).toBe('+4');
    update((h) => h.names.set(['Three', 'One', 'Two']));
    expect(visible()).toEqual(['Three', 'One']);
    expect(more()?.textContent).toBe('+1');
    update((h) => h.names.set(['Three', 'One']));
    expect(visible()).toEqual(['Three', 'One']);
    expect(more()).toBeNull();
  });

  it.each([0, 'none'])('falls back to four avatars for max=%j', (max) => {
    const { update, visible } = render();
    update((h) => h.max.set(max));
    expect(visible()).toEqual(['One', 'Two', 'Three', 'Four']);
  });

  it('gives the sum the size of the group', () => {
    const { update, more } = render();
    const classes = () => Array.from(more()!.classList).sort();
    expect(classes()).toEqual(['pn-avatar', 'pn-avatar-md', 'pn-avatar-more']);
    update((h) => h.size.set('sm'));
    expect(classes()).toEqual(['pn-avatar', 'pn-avatar-more', 'pn-avatar-sm']);
  });

  it('reads the sum out in the current language', () => {
    TestBed.inject(PnI18n).setLang('de');
    const { fixture, more } = render();
    expect(more()?.getAttribute('role')).toBe('img');
    expect(more()?.getAttribute('aria-label')).toBe('und 2 weitere');
    TestBed.inject(PnI18n).setLang('en');
    fixture.detectChanges();
    expect(more()?.getAttribute('aria-label')).toBe('and 2 more');
  });
});
