import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnSheetComponent } from './sheet.component';

// jsdom has no layout: this covers what is measured and when. That the focused field really ends up above the
// buttons is tested in a browser (e2e/sheet-focus.spec.ts).

@Component({
  selector: 'pn-test-content',
  template: `@if (show()) {
    <div class="pn-sheet-actions" id="own"></div>
  }`,
})
class Content {
  readonly show = signal(false);
}

@Component({
  imports: [PnSheetComponent, Content],
  template: `@if (mounted()) {
    <pn-sheet title="Edit booking" [open]="open()" [autoFocus]="false">
      <input id="field" />
      <pn-test-content />
      @if (withActions()) {
        <button pnActions id="save">Save</button>
      }
    </pn-sheet>
  }`,
})
class Host {
  readonly mounted = signal(true);
  /** `undefined` renders the sheet in place. */
  readonly open = signal<boolean | undefined>(true);
  readonly withActions = signal(true);
}

class ResizeObserverStub {
  static all: ResizeObserverStub[] = [];
  readonly observed = new Set<Element>();
  constructor(private readonly callback: () => void) {
    ResizeObserverStub.all.push(this);
  }
  observe = (el: Element) => this.observed.add(el);
  unobserve = (el: Element) => this.observed.delete(el);
  disconnect = () => this.observed.clear();
  static resize(): void {
    for (const observer of this.all) if (observer.observed.size) observer.callback();
  }
}

describe('PnSheetReserve', () => {
  const heights: Record<string, number> = {};
  const key = (el: HTMLElement) => el.id || 'bar';

  beforeEach(() => {
    ResizeObserverStub.all = [];
    Object.assign(heights, { bar: 100, own: 70 });
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.matches('.pn-sheet-actions') && this.style.display !== 'none'
        ? (heights[key(this)] ?? 0)
        : 0;
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  async function setup(presented = true) {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.open.set(presented || undefined);
    fixture.autoDetectChanges();
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const panel = document.querySelector('.pn-sheet') as HTMLElement;
    const reserved = () => panel.style.getPropertyValue('--pn-sheet-reserve');
    const content = fixture.debugElement.query((d) => d.name === 'pn-test-content')
      .componentInstance as Content;
    return { fixture, host: fixture.componentInstance, panel, reserved, content };
  }

  /** Focuses an element with or without `:focus-visible` and returns the spy of its `scrollIntoView()`. */
  const focusIn = (panel: HTMLElement) => (selector: string, focusVisible: boolean) => {
    const el = panel.querySelector<HTMLElement>(selector)!;
    const scroll = vi.fn();
    el.scrollIntoView = scroll;
    vi.spyOn(el, 'matches').mockImplementation((s) => s === ':focus-visible' && focusVisible);
    el.focus();
    return scroll;
  };

  it('reserves the height of the buttons in [pnActions]', async () => {
    const { reserved } = await setup();
    expect(reserved()).toBe('100px');
  });

  it('follows the buttons when they grow, go and come back', async () => {
    const { fixture, host, reserved } = await setup();
    heights['bar'] = 164;
    ResizeObserverStub.resize();
    expect(reserved()).toBe('164px');
    host.withActions.set(false);
    await fixture.whenStable();
    ResizeObserverStub.resize();
    expect(reserved()).toBe('0px');
    host.withActions.set(true);
    await fixture.whenStable();
    ResizeObserverStub.resize();
    expect(reserved()).toBe('164px');
  });

  it('finds an element of the class pn-sheet-actions that appears later in the content', async () => {
    const { fixture, host, content, reserved } = await setup();
    host.withActions.set(false);
    await fixture.whenStable();
    content.show.set(true);
    await fixture.whenStable();
    expect(reserved()).toBe('70px');
    heights['own'] = 90;
    ResizeObserverStub.resize();
    expect(reserved()).toBe('90px');
    content.show.set(false);
    await fixture.whenStable();
    expect(reserved()).toBe('0px');
  });

  it('brings the focused field back up when the buttons grow over it, and only then', async () => {
    const { panel } = await setup();
    const field = panel.querySelector<HTMLElement>('#field')!;
    const bar = panel.querySelector<HTMLElement>('.pn-sheet-actions')!;
    const scroll = vi.fn();
    field.scrollIntoView = scroll;
    const place = (el: HTMLElement, top: number, bottom: number) =>
      vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, top, 300, bottom - top));
    const grow = () => {
      heights['bar']!++;
      ResizeObserverStub.resize();
    };
    place(bar, 500, 600);
    const fieldAt = place(field, 520, 542);
    grow();
    expect(scroll).not.toHaveBeenCalled(); // it has no focus
    field.focus();
    scroll.mockClear(); // the focus itself scrolls too, see below
    grow();
    expect(scroll).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
    fieldAt.mockReturnValue(new DOMRect(0, 300, 300, 22));
    grow();
    fieldAt.mockReturnValue(new DOMRect(0, 700, 300, 22)); // the user has scrolled on
    grow();
    expect(scroll).toHaveBeenCalledOnce();
  });

  it('scrolls a focused field above the buttons, but neither a pressed button nor the buttons below', async () => {
    const { panel } = await setup();
    const focus = focusIn(panel);
    expect(focus('#field', true)).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
    expect(focus('.pn-sheet-head button', false)).not.toHaveBeenCalled();
    expect(focus('#save', true)).not.toHaveBeenCalled();
  });

  it('does not scroll the page around a sheet rendered in place', async () => {
    const { panel, reserved } = await setup(false);
    expect(reserved()).toBe('100px');
    expect(focusIn(panel)('#field', true)).not.toHaveBeenCalled();
  });

  it('stops observing when the sheet is destroyed', async () => {
    const { fixture, host } = await setup();
    const observing = () => ResizeObserverStub.all.filter((o) => o.observed.size).length;
    expect(observing()).toBe(1);
    host.mounted.set(false);
    await fixture.whenStable();
    expect(observing()).toBe(0);
  });

  it('measures once without ResizeObserver', async () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const { reserved } = await setup();
    expect(reserved()).toBe('100px');
  });
});
