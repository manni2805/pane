import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnMediaTile } from './media-tile.component';

@Component({
  imports: [PnMediaTile],
  template: `<pn-media-tile
    class="app-own"
    [src]="src()"
    [alt]="alt()"
    [ratio]="ratio()"
    [title]="title()"
    [subtitle]="subtitle()"
  >
    <div pnMedia class="placeholder"></div>
    @if (slots()) {
      <em pnTitle>Slot title</em>
    }
    @if (slots()) {
      <em pnSubtitle>Slot subtitle</em>
    }
  </pn-media-tile>`,
})
class Host {
  readonly src = signal<string | undefined>('/photo.jpg');
  readonly alt = signal<string | undefined>('Lake at dusk');
  readonly ratio = signal<string | undefined>(undefined);
  readonly title = signal<string | undefined>(undefined);
  readonly subtitle = signal<string | undefined>(undefined);
  readonly slots = signal(false);
}

@Component({
  imports: [PnMediaTile],
  template: `<pn-media-tile title="Cabin" [src]="src">
    <button type="button" pnTopStart>ts</button>
    <button type="button" pnTopEnd>te</button>
    <button type="button" pnBottomStart>bs</button>
    <button type="button" pnBottomEnd>be</button>
  </pn-media-tile>`,
})
class StaticHost {
  readonly src = '/cabin.jpg';
}

function render() {
  const fixture = TestBed.createComponent(Host);
  document.body.appendChild(fixture.nativeElement as HTMLElement);
  fixture.detectChanges();
  const el = (fixture.nativeElement as HTMLElement).querySelector('pn-media-tile') as HTMLElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  const display = (selector: string) =>
    getComputedStyle(el.querySelector(selector) as Element).display;
  return { el, update, display, img: () => el.querySelector('img') };
}

describe('PnMediaTile', () => {
  it('shows the picture lazily in a 4 / 3 frame', () => {
    const { el, img, update } = render();
    const frame = el.querySelector<HTMLElement>('figure.pn-media > .pn-media-frame');
    expect(frame?.style.aspectRatio).toBe('4 / 3');
    expect(img()?.parentElement).toBe(frame);
    expect(img()?.getAttribute('src')).toBe('/photo.jpg');
    expect(img()?.getAttribute('alt')).toBe('Lake at dusk');
    expect(img()?.getAttribute('loading')).toBe('lazy');
    expect(el.querySelector('.placeholder')).toBeNull();
    update((h) => h.ratio.set('1 / 1'));
    expect(frame?.style.aspectRatio).toBe('1 / 1');
  });

  it('gives a decorative picture an empty alt', () => {
    const { img, update } = render();
    update((h) => h.alt.set(undefined));
    expect(img()?.getAttribute('alt')).toBe('');
  });

  it('shows the medium without src and when the picture does not load, and tries a new src', () => {
    const { el, img, update } = render();
    update(() => img()?.dispatchEvent(new Event('error')));
    expect(img()).toBeNull();
    expect(el.querySelector('.pn-media-frame > .placeholder')).not.toBeNull();
    update((h) => h.src.set('/other.jpg'));
    expect(img()?.getAttribute('src')).toBe('/other.jpg');
    expect(el.querySelector('.placeholder')).toBeNull();
    update((h) => h.src.set(undefined));
    expect(img()).toBeNull();
    expect(el.querySelector('.pn-media-frame > .placeholder')).not.toBeNull();
  });

  it('puts the controls into their corners and leaves empty corners out', () => {
    const fixture = TestBed.createComponent(StaticHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    for (const corner of ['ts', 'te', 'bs', 'be'])
      expect(
        el.querySelector(`.pn-media-frame > .pn-media-slot.pn-media-${corner}`)?.textContent,
      ).toBe(corner);
    const { display } = render();
    for (const corner of ['ts', 'te', 'bs', 'be'])
      expect(display(`.pn-media-${corner}`)).toBe('none');
  });

  it('has a caption only when there is a title or a subtitle', () => {
    const { el, update, display } = render();
    expect(display('.pn-media-cap')).toBe('none');
    update((h) => h.subtitle.set('2 nights'));
    expect(display('figcaption.pn-media-cap')).not.toBe('none');
    expect(el.querySelector('.pn-media-sub')?.textContent).toBe('2 nights');
    expect(display('.pn-media-title')).toBe('none');
    update((h) => {
      h.subtitle.set(undefined);
      h.title.set('Cabin');
    });
    expect(el.querySelector('.pn-media-title')?.textContent).toBe('Cabin');
    expect(display('.pn-media-sub')).toBe('none');
  });

  it('takes title and subtitle as slots, also when they appear later', () => {
    const { el, update, display } = render();
    update((h) => h.slots.set(true));
    expect(display('.pn-media-cap')).not.toBe('none');
    expect(el.querySelector('.pn-media-title > em')?.textContent).toBe('Slot title');
    expect(el.querySelector('.pn-media-sub > em')?.textContent).toBe('Slot subtitle');
  });

  it('is a block, and a static title does not become a native tooltip', () => {
    const { el } = render();
    expect(getComputedStyle(el).display).toBe('block');
    el.hidden = true;
    expect(getComputedStyle(el).display).toBe('none');
    const fixture = TestBed.createComponent(StaticHost);
    fixture.detectChanges();
    const tile = (fixture.nativeElement as HTMLElement).querySelector('pn-media-tile');
    expect(tile?.hasAttribute('title')).toBe(false);
    expect(tile?.querySelector('.pn-media-title')?.textContent).toBe('Cabin');
  });
});
