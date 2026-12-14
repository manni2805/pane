import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { PnMaterial } from '@manni2805/pane/core';
import { PnNavBar } from './nav-bar.component';

@Component({
  imports: [PnNavBar],
  template: `<pn-nav-bar
    class="app-own"
    [title]="title()"
    [subtitle]="subtitle()"
    [mode]="mode()"
    [heading]="heading()"
    [floating]="floating()"
    [material]="material()"
  >
    @if (leading()) {
      <button pnLeading class="back">Back</button>
    }
    @if (trailing()) {
      <button pnTrailing class="action">Search</button>
    }
    <p class="extra">Filter</p>
  </pn-nav-bar>`,
})
class Host {
  readonly title = signal('Bookings');
  readonly subtitle = signal<string | undefined>(undefined);
  readonly mode = signal<'large' | 'inline'>('large');
  readonly heading = signal<boolean | string>(true);
  readonly floating = signal<boolean | string>(false);
  readonly material = signal<PnMaterial | undefined>(undefined);
  readonly leading = signal(false);
  readonly trailing = signal(true);
}

@Component({
  imports: [PnNavBar],
  template: `<pn-nav-bar title="Plain" />
    <pn-nav-bar
      ><b pnTitle>{{ rich }}</b
      ><i pnSubtitle>Below</i></pn-nav-bar
    >`,
})
class StaticHost {
  readonly rich = 'Rich';
}

async function setup(change: (h: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const update = async (next: (h: Host) => void) => {
    next(fixture.componentInstance);
    await fixture.whenStable();
  };
  await update(change);
  const bar = fixture.nativeElement.querySelector('pn-nav-bar') as HTMLElement;
  const find = (selector: string) => bar.querySelector<HTMLElement>(selector);
  const shown = (selector: string) => {
    const el = find(selector);
    return !!el && getComputedStyle(el).display !== 'none';
  };
  return { bar, find, shown, update };
}

describe('PnNavBar', () => {
  afterEach(() => (document.body.innerHTML = ''));

  describe('large', () => {
    it('is the default: regular glass without radius and shadow, the classes of the app stay', async () => {
      const { bar } = await setup();
      for (const c of ['app-own', 'pn-nav', 'pn-glass', 'pn-nav-largemode']) {
        expect(bar.classList).toContain(c);
      }
      expect(bar.classList).not.toContain('pn-nav-compact');
      expect(bar.style.borderRadius).toMatch(/^0(px)?$/);
      expect(bar.style.borderWidth).toMatch(/^0(px)? 0(px)? 1px$/);
      expect(bar.style.boxShadow).toBe('none');
    });

    it('is a block: a custom element is inline by default', async () => {
      const { bar } = await setup();
      expect(getComputedStyle(bar).display).toBe('block');
    });

    it('shows the title as h1, or as plain text for a second bar', async () => {
      const { find, update } = await setup();
      expect(find('h1.pn-nav-large-text')?.textContent?.trim()).toBe('Bookings');
      await update((h) => h.heading.set(false));
      expect(find('h1')).toBeNull();
      expect(find('span.pn-nav-large-text')?.textContent?.trim()).toBe('Bookings');
    });

    it('puts the actions next to the title while there is no leading part', async () => {
      const { bar, find, shown } = await setup();
      expect(bar.classList).toContain('pn-nav-titlerow');
      expect(find('.pn-nav-large > .pn-nav-trail > .action')).not.toBeNull();
      expect(shown('.pn-nav-bar')).toBe(false);
    });

    it('moves the actions into the row above as soon as a leading part appears, and back', async () => {
      const { bar, find, shown, update } = await setup();
      await update((h) => h.leading.set(true));
      expect(bar.classList).not.toContain('pn-nav-titlerow');
      expect(shown('.pn-nav-bar')).toBe(true);
      expect(find('.pn-nav-bar > .pn-nav-lead > .back')).not.toBeNull();
      expect(find('.pn-nav-bar > .pn-nav-trail > .action')).not.toBeNull();
      expect(find('.pn-nav-large .pn-nav-trail')).toBeNull();
      await update((h) => h.leading.set(false));
      expect(bar.classList).toContain('pn-nav-titlerow');
      expect(find('.pn-nav-large > .pn-nav-trail > .action')).not.toBeNull();
    });

    it('takes no room for missing actions or a missing subtitle', async () => {
      const { find, shown, update } = await setup((h) => h.trailing.set(false));
      expect(shown('.pn-nav-large > .pn-nav-trail')).toBe(false);
      expect(shown('.pn-nav-sub')).toBe(false);
      await update((h) => h.subtitle.set('3 open'));
      expect(shown('.pn-nav-sub')).toBe(true);
      expect(find('.pn-nav-sub')?.textContent?.trim()).toBe('3 open');
    });

    it('shows its content at the end', async () => {
      const { bar } = await setup();
      expect(bar.lastElementChild?.className).toBe('extra');
    });
  });

  describe('inline', () => {
    it('is compact with a centred level-1 heading between leading and trailing', async () => {
      const { bar, find } = await setup((h) => {
        h.mode.set('inline');
        h.leading.set(true);
        h.subtitle.set('never shown');
      });
      expect(bar.classList).toContain('pn-nav-compact');
      expect(bar.classList).not.toContain('pn-nav-largemode');
      expect(bar.classList).not.toContain('pn-nav-titlerow');
      expect(bar.getAttribute('style') ?? '').not.toContain('border');
      expect(Array.from(find('.pn-nav-bar')?.children ?? [], (c) => c.className)).toEqual([
        'pn-nav-lead',
        'pn-nav-title',
        'pn-nav-trail',
      ]);
      expect(find('.pn-nav-title')?.getAttribute('role')).toBe('heading');
      expect(find('.pn-nav-title')?.getAttribute('aria-level')).toBe('1');
      expect(find('.pn-nav-title')?.textContent?.trim()).toBe('Bookings');
      expect(find('.pn-nav-trail > .action')).not.toBeNull();
      expect(find('.pn-nav-large')).toBeNull();
      expect(find('.pn-nav-sub')).toBeNull();
    });

    it('keeps the empty sides, which centre the title', async () => {
      const { shown } = await setup((h) => {
        h.mode.set('inline');
        h.trailing.set(false);
      });
      expect(shown('.pn-nav-bar > .pn-nav-lead')).toBe(true);
      expect(shown('.pn-nav-bar > .pn-nav-trail')).toBe(true);
    });

    it('has no heading role with heading="false"', async () => {
      const { find } = await setup((h) => {
        h.mode.set('inline');
        h.heading.set('false');
      });
      expect(find('.pn-nav-title')?.hasAttribute('role')).toBe(false);
      expect(find('.pn-nav-title')?.hasAttribute('aria-level')).toBe(false);
    });

    it('takes the material', async () => {
      const { bar } = await setup((h) => h.material.set('thick'));
      expect(bar.classList).toContain('pn-glass-thick');
    });
  });

  describe('floating', () => {
    it('is three chips without a bar', async () => {
      const { bar, find } = await setup((h) => {
        h.mode.set('inline');
        h.floating.set('');
        h.leading.set(true);
      });
      expect(Array.from(bar.classList).sort()).toEqual(['app-own', 'pn-nav-float']);
      expect(find('.pn-nav-float-lead > .back')).not.toBeNull();
      expect(find('.pn-nav-float-trail > .action')).not.toBeNull();
      const title = find('h1.pn-nav-float-title');
      expect(title?.textContent?.trim()).toBe('Bookings');
      expect(title?.classList).toContain('pn-glass-thin');
      expect(find('.pn-nav-bar')).toBeNull();
    });

    it('is no heading for a second bar', async () => {
      const { find } = await setup((h) => {
        h.mode.set('inline');
        h.floating.set(true);
        h.heading.set(false);
      });
      expect(find('h1')).toBeNull();
      expect(find('.pn-nav-float-title')?.textContent?.trim()).toBe('Bookings');
    });

    it('has no effect on the large bar', async () => {
      const { bar } = await setup((h) => h.floating.set(true));
      expect(bar.classList).toContain('pn-nav-largemode');
      expect(bar.classList).not.toContain('pn-nav-float');
    });
  });

  it('projects pnTitle and pnSubtitle and leaves no native tooltip from a static title', async () => {
    const fixture = TestBed.createComponent(StaticHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const bars = (fixture.nativeElement as HTMLElement).querySelectorAll('pn-nav-bar');
    expect(bars[0]?.hasAttribute('title')).toBe(false);
    expect(bars[0]?.querySelector('h1')?.textContent?.trim()).toBe('Plain');
    expect(bars[1]?.querySelector('h1 > b')?.textContent).toBe('Rich');
    expect(bars[1]?.querySelector('.pn-nav-sub > i')?.textContent).toBe('Below');
  });
});
