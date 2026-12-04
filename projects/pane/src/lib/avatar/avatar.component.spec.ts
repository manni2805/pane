import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnAvatar } from './avatar.component';

@Component({
  imports: [PnAvatar],
  template: `<pn-avatar [name]="name()" [src]="src()" [initials]="initials()" [size]="size()" />`,
})
class Host {
  readonly name = signal<string | undefined>(undefined);
  readonly src = signal<string | undefined>(undefined);
  readonly initials = signal<string | undefined>(undefined);
  readonly size = signal<'sm' | 'md' | 'lg'>('md');
}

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
});
