import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PN_ICONS, PnIcon } from './icon.component';

@Component({
  imports: [PnIcon],
  template: `<pn-icon
    [name]="name()"
    [size]="size()"
    [strokeWidth]="strokeWidth()"
    [label]="label()"
  />`,
})
class Host {
  readonly name = signal('search');
  readonly size = signal<number | string>(24);
  readonly strokeWidth = signal<number | string>(1.75);
  readonly label = signal<string | undefined>(undefined);
}

function render(providers: unknown[] = []) {
  TestBed.configureTestingModule({ providers: providers as never[] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const svg = () => fixture.nativeElement.querySelector('svg') as SVGSVGElement;
  const path = () => svg().querySelector('path') as SVGPathElement;
  const update = (change: (host: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { fixture, svg, path, update };
}

describe('PnIcon', () => {
  afterEach(() => vi.restoreAllMocks());

  it('draws the path of the named icon on a 24 × 24 grid with stroke 1.75 and round caps', () => {
    const { svg, path } = render();
    expect(svg().getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg().getAttribute('width')).toBe('24');
    expect(svg().getAttribute('height')).toBe('24');
    expect(svg().getAttribute('stroke-width')).toBe('1.75');
    expect(svg().getAttribute('stroke-linecap')).toBe('round');
    expect(svg().getAttribute('stroke-linejoin')).toBe('round');
    expect(path().getAttribute('d')).toBe(PN_ICON_PATHS.search);
  });

  it('inherits currentColor as stroke and has no fill', () => {
    const { svg } = render();
    expect(svg().getAttribute('stroke')).toBe('currentColor');
    expect(svg().getAttribute('fill')).toBe('none');
  });

  it('follows a changed name', () => {
    const { path, update } = render();
    update((h) => h.name.set('plus'));
    expect(path().getAttribute('d')).toBe(PN_ICON_PATHS.plus);
  });

  it('takes size and stroke width, also as attribute strings', () => {
    const { svg, update } = render();
    update((h) => {
      h.size.set('20');
      h.strokeWidth.set('2');
    });
    expect(svg().getAttribute('width')).toBe('20');
    expect(svg().getAttribute('height')).toBe('20');
    expect(svg().getAttribute('stroke-width')).toBe('2');
  });

  it('is decorative without a label: hidden from assistive technology and never focusable', () => {
    const { svg } = render();
    expect(svg().getAttribute('aria-hidden')).toBe('true');
    expect(svg().hasAttribute('role')).toBe(false);
    expect(svg().hasAttribute('aria-label')).toBe(false);
    expect(svg().getAttribute('focusable')).toBe('false');
  });

  it('is an image with a name when it carries meaning alone (label)', () => {
    const { svg, update } = render();
    update((h) => h.label.set('Search'));
    expect(svg().getAttribute('role')).toBe('img');
    expect(svg().getAttribute('aria-label')).toBe('Search');
    expect(svg().hasAttribute('aria-hidden')).toBe(false);
  });

  it('fills the icons that are drawn as shapes (more)', () => {
    const { svg, update } = render();
    update((h) => h.name.set('more'));
    expect(svg().getAttribute('fill')).toBe('currentColor');
    expect(svg().getAttribute('stroke')).toBe('none');
  });

  it('only counts the svg in the layout (host is display: contents)', () => {
    const { fixture } = render();
    const host = fixture.nativeElement.querySelector('pn-icon') as HTMLElement;
    expect(getComputedStyle(host).display).toBe('contents');
  });

  it('draws app icons provided through PN_ICONS, from several providers', () => {
    const { path, update } = render([
      { provide: PN_ICONS, useValue: { target: 'M1 1h2' }, multi: true },
      { provide: PN_ICONS, useValue: { plane: 'M3 3h4' }, multi: true },
    ]);
    update((h) => h.name.set('target'));
    expect(path().getAttribute('d')).toBe('M1 1h2');
    update((h) => h.name.set('plane'));
    expect(path().getAttribute('d')).toBe('M3 3h4');
  });

  it('keeps the built-in icons when app icons are provided', () => {
    const { path } = render([{ provide: PN_ICONS, useValue: { target: 'M1 1h2' }, multi: true }]);
    expect(path().getAttribute('d')).toBe(PN_ICON_PATHS.search);
  });

  // The component remembers reported names for the whole page, so every test uses names of its own.
  it('draws nothing for an unknown name and warns about it in development', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { path, update } = render();
    update((h) => h.name.set('unknown-a'));
    expect(path().getAttribute('d')).toBe('');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain('unknown-a');
  });

  it('warns only once per unknown name, also for several icons and after switching back', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const first = render();
    first.update((h) => h.name.set('unknown-b'));
    const second = TestBed.createComponent(Host);
    second.componentInstance.name.set('unknown-b');
    second.detectChanges();
    first.update((h) => h.name.set('search'));
    first.update((h) => h.name.set('unknown-b'));
    expect(warn).toHaveBeenCalledTimes(1);
    first.update((h) => h.name.set('unknown-c'));
    expect(warn).toHaveBeenCalledTimes(2);
    expect(String(warn.mock.calls[1]?.[0])).toContain('unknown-c');
  });

  it('does not warn about known names', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    render();
    expect(warn).not.toHaveBeenCalled();
  });
});
