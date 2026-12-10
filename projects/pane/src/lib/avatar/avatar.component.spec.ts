import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnListRow } from '../list-row/list-row.component';
import { PnAvatar } from './avatar.component';

@Component({
  imports: [PnAvatar],
  template: `<pn-avatar
    [name]="name()"
    [src]="src()"
    [initials]="initials()"
    [size]="size()"
    [shape]="shape()"
  />`,
})
class Host {
  readonly name = signal<string | undefined>(undefined);
  readonly src = signal<string | undefined>(undefined);
  readonly initials = signal<string | undefined>(undefined);
  readonly size = signal<'sm' | 'md' | 'lg'>('md');
  readonly shape = signal<'circle' | 'square'>('circle');
}

@Component({
  imports: [PnAvatar, PnListRow],
  template: `<pn-list-row title="Current account" subtitle="Example Bank">
    <pn-avatar pnIcon shape="square" initials="EB" />
  </pn-list-row>`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class RowHost {}

function render(init: (h: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host);
  init(fixture.componentInstance);
  fixture.detectChanges();
  const avatar = fixture.nativeElement.querySelector('pn-avatar') as HTMLElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { avatar, update };
}

describe('PnAvatar', () => {
  it.each([
    ['sm', 'pn-avatar-sm', '16'],
    ['md', 'pn-avatar-md', '20'],
    ['lg', 'pn-avatar-lg', '28'],
  ] as const)('size %s has the class %s and a person icon of %s px', (size, cls, px) => {
    const { avatar } = render((h) => h.size.set(size));
    expect(Array.from(avatar.classList).sort()).toEqual(['pn-avatar', cls]);
    const svg = avatar.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe(px);
    expect(svg.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.user);
  });

  it.each([
    ['test person', 'TP'],
    ['  Test   Middle Person ', 'TM'],
    ['Test', 'T'],
    ['östlich Person', 'ÖP'],
    ['\u{1D4AF}est Person', '\u{1D4AF}P'],
  ])('takes up to two initials from the name “%s”', (name, expected) => {
    expect(render((h) => h.name.set(name)).avatar.textContent).toBe(expected);
  });

  it('prefers given initials', () => {
    const { avatar } = render((h) => {
      h.name.set('Test Person');
      h.initials.set('XY');
    });
    expect(avatar.textContent).toBe('XY');
  });

  it('is an image with the name; the initials are not read out', () => {
    const { avatar } = render((h) => h.name.set('Test Person'));
    expect(avatar.getAttribute('role')).toBe('img');
    expect(avatar.getAttribute('aria-label')).toBe('Test Person');
    expect(avatar.hasAttribute('aria-hidden')).toBe(false);
    expect(avatar.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
  });

  it.each([undefined, '', '   '])('is decorative with a person icon for the name %j', (name) => {
    const { avatar } = render((h) => h.name.set(name));
    expect(avatar.getAttribute('aria-hidden')).toBe('true');
    expect(avatar.hasAttribute('role')).toBe(false);
    expect(avatar.hasAttribute('aria-label')).toBe(false);
    expect(avatar.querySelector('svg')).not.toBeNull();
  });

  it('shows the photo instead of the initials; the name stays on the avatar', () => {
    const { avatar } = render((h) => {
      h.name.set('Test Person');
      h.src.set('data:image/gif;base64,AAAA');
    });
    const img = avatar.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('data:image/gif;base64,AAAA');
    expect(img.getAttribute('alt')).toBe('');
    expect(avatar.textContent).toBe('');
  });

  it('falls back to the initials when the photo fails, and tries a new photo again', () => {
    const { avatar, update } = render((h) => {
      h.name.set('Test Person');
      h.src.set('data:image/gif;base64,AAAA');
    });
    avatar.querySelector('img')!.dispatchEvent(new Event('error'));
    update(() => undefined);
    expect(avatar.querySelector('img')).toBeNull();
    expect(avatar.textContent).toBe('TP');
    update((h) => h.src.set('data:image/gif;base64,BBBB'));
    expect(avatar.querySelector('img')?.getAttribute('src')).toBe('data:image/gif;base64,BBBB');
  });

  describe('square, for logos', () => {
    it.each(['sm', 'md', 'lg'] as const)('adds pn-avatar-square in size %s', (size) => {
      const { avatar } = render((h) => {
        h.size.set(size);
        h.shape.set('square');
        h.name.set('Example Bank');
      });
      expect(Array.from(avatar.classList).sort()).toEqual([
        'pn-avatar',
        `pn-avatar-${size}`,
        'pn-avatar-square',
      ]);
    });

    it('takes the initials from the name and is an image named after it', () => {
      const { avatar } = render((h) => {
        h.shape.set('square');
        h.name.set('Example Bank');
      });
      expect(avatar.textContent).toBe('EB');
      expect(avatar.getAttribute('role')).toBe('img');
      expect(avatar.getAttribute('aria-label')).toBe('Example Bank');
    });

    it('shows the whole logo, not a cut-out', () => {
      const { avatar } = render((h) => {
        h.shape.set('square');
        h.name.set('Example Bank');
        h.src.set('data:image/gif;base64,AAAA');
      });
      expect(getComputedStyle(avatar.querySelector('img')!).objectFit).toBe('contain');
    });

    it('stays an empty decorative tile without a name: a person icon would be wrong for a logo', () => {
      const { avatar, update } = render((h) => h.shape.set('square'));
      expect(avatar.querySelector('svg')).toBeNull();
      expect(avatar.textContent).toBe('');
      expect(avatar.getAttribute('aria-hidden')).toBe('true');
      update((h) => h.initials.set('EB'));
      expect(avatar.textContent).toBe('EB');
    });

    it('is round again with the default shape', () => {
      const { avatar, update } = render((h) => h.shape.set('square'));
      update((h) => h.shape.set('circle'));
      expect(avatar.classList).not.toContain('pn-avatar-square');
      expect(avatar.querySelector('svg path')?.getAttribute('d')).toBe(PN_ICON_PATHS.user);
    });

    it('fills the icon tile of a list row', () => {
      const fixture = TestBed.createComponent(RowHost);
      fixture.detectChanges();
      const avatar = (fixture.nativeElement as HTMLElement).querySelector(
        '.pn-row-icon > pn-avatar',
      ) as HTMLElement;
      expect(avatar).not.toBeNull();
      expect(getComputedStyle(avatar).width).toBe('100%');
      expect(getComputedStyle(avatar).height).toBe('100%');
    });
  });
});
