import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnBanner, type PnBannerAction } from './banner.component';

@Component({
  imports: [PnBanner],
  template: `<pn-banner
      class="full"
      title="You are offline"
      [tone]="tone()"
      [action]="action()"
      [secondaryAction]="secondaryAction()"
      (closed)="closed = closed + 1"
      >Changes are sent later.</pn-banner
    >
    <pn-banner class="bare" />
    <pn-banner class="slots"><b pnTitle>Rich title</b></pn-banner>`,
})
class Host {
  readonly tone = signal<'info' | 'success' | 'warning' | 'danger'>('info');
  readonly action = signal<PnBannerAction | undefined>(undefined);
  readonly secondaryAction = signal<PnBannerAction | undefined>(undefined);
  closed = 0;
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const query = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { fixture, query, update, host: fixture.componentInstance };
}

const shown = (el: Element) => getComputedStyle(el).display !== 'none';

describe('PnBanner', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  const initialLang = document.documentElement.lang;
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.documentElement.lang = initialLang;
    document.documentElement.removeAttribute('data-reduce-motion');
  });

  describe('content', () => {
    it.each([
      ['info', 'info', 'status'],
      ['success', 'check-circle', 'status'],
      ['warning', 'alert', 'status'],
      ['danger', 'error', 'alert'],
    ] as const)('tone %s shows the icon %s and is announced as %s', (tone, icon, role) => {
      const { query, update } = render();
      update((h) => h.tone.set(tone));
      const banner = query('.full');
      expect(Array.from(banner.classList).sort()).toEqual([
        'full',
        'pn-banner',
        `pn-banner-${tone}`,
      ]);
      expect(banner.getAttribute('role')).toBe(role);
      expect(query('.full > .pn-banner-icon path').getAttribute('d')).toBe(PN_ICON_PATHS[icon]);
      expect(query('.full > .pn-banner-icon svg').getAttribute('aria-hidden')).toBe('true');
      expect(query('.full > .pn-banner-icon svg').getAttribute('width')).toBe('20');
    });

    it('is an info banner by default', () => {
      expect(render().query('.bare').classList).toContain('pn-banner-info');
    });

    it('shows title and text, without a native tooltip', () => {
      const { query } = render();
      expect(query('.full .pn-banner-body > .pn-banner-title').textContent).toBe('You are offline');
      expect(query('.full .pn-banner-body > .pn-banner-text').textContent).toBe(
        'Changes are sent later.',
      );
      expect(query('.full').hasAttribute('title')).toBe(false);
      expect(query('.slots .pn-banner-title > b').textContent).toBe('Rich title');
    });

    it('takes no room for a missing title and text', () => {
      const { query } = render();
      expect(shown(query('.bare .pn-banner-title'))).toBe(false);
      expect(shown(query('.bare .pn-banner-text'))).toBe(false);
      expect(shown(query('.full .pn-banner-title'))).toBe(true);
    });
  });

  describe('actions', () => {
    it('has no buttons without actions and without a close listener', () => {
      expect(render().query('.bare button')).toBeNull();
    });

    it('runs the action at once and stays', () => {
      const { query, update } = render();
      const onClick = vi.fn();
      update((h) => h.action.set({ label: 'Try again', onClick }));
      const button = query('.full .pn-banner-body > .pn-banner-action') as HTMLButtonElement;
      expect(button.type).toBe('button');
      expect(button.textContent?.trim()).toBe('Try again');
      button.click();
      update(() => undefined);
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(query('.full').classList).not.toContain('pn-banner-leaving');
    });

    it('puts the secondary action next to the action, in its own colour class', () => {
      const { query, update } = render();
      update((h) => {
        h.action.set({ label: 'Pay', onClick: vi.fn() });
        h.secondaryAction.set({ label: 'Later', onClick: vi.fn() });
      });
      const buttons = Array.from(query('.full .pn-banner-actions').children);
      expect(buttons.map((b) => b.textContent?.trim())).toEqual(['Pay', 'Later']);
      expect(buttons.map((b) => b.className)).toEqual([
        'pn-banner-action',
        'pn-banner-action pn-banner-action-secondary',
      ]);
    });

    it('shows no secondary action without an action', () => {
      const { query, update } = render();
      update((h) => h.secondaryAction.set({ label: 'Later', onClick: vi.fn() }));
      expect(query('.full .pn-banner-action')).toBeNull();
    });
  });

  describe('leaving', () => {
    it('shows the close button only when the app listens to closed', () => {
      const { query } = render();
      expect(query('.full > .pn-banner-close')).not.toBeNull();
      expect(query('.bare .pn-banner-close')).toBeNull();
    });

    it('names the close button in the current language', () => {
      TestBed.inject(PnI18n).setLang('de');
      const { fixture, query } = render();
      expect(query('.full .pn-banner-close').getAttribute('aria-label')).toBe('Schließen');
      TestBed.inject(PnI18n).setLang('en');
      fixture.detectChanges();
      expect(query('.full .pn-banner-close').getAttribute('aria-label')).toBe('Close');
    });

    it('shrinks away from its measured height before it reports closed, once', () => {
      const { fixture, query, host } = render();
      const banner = query('.full');
      Object.defineProperty(banner, 'offsetHeight', { value: 84 });
      query('.full .pn-banner-close').click();
      query('.full .pn-banner-close').click();
      fixture.detectChanges();
      expect(banner.classList).toContain('pn-banner-leaving');
      expect(banner.style.getPropertyValue('--pn-bh')).toBe('84px');
      vi.advanceTimersByTime(359);
      expect(host.closed).toBe(0);
      vi.advanceTimersByTime(1);
      expect(host.closed).toBe(1);
      // An app that keeps the banner gets it back.
      vi.advanceTimersByTime(120);
      fixture.detectChanges();
      expect(banner.classList).not.toContain('pn-banner-leaving');
      expect(host.closed).toBe(1);
    });

    it('shrinks away before the secondary action runs', () => {
      const { query, update } = render();
      const onClick = vi.fn();
      update((h) => {
        h.action.set({ label: 'Pay', onClick: vi.fn() });
        h.secondaryAction.set({ label: 'Later', onClick });
      });
      query('.full .pn-banner-action-secondary').click();
      expect(onClick).not.toHaveBeenCalled();
      vi.advanceTimersByTime(360);
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('calls both actions as methods of their object, so that they may use this', () => {
      const { query, update } = render();
      const called: string[] = [];
      const entry = (label: string) => ({
        label,
        onClick(this: PnBannerAction) {
          called.push(this.label);
        },
      });
      update((h) => {
        h.action.set(entry('Pay') as PnBannerAction);
        h.secondaryAction.set(entry('Later') as PnBannerAction);
      });
      query('.full .pn-banner-action').click();
      query('.full .pn-banner-action-secondary').click();
      vi.advanceTimersByTime(360);
      expect(called).toEqual(['Pay', 'Later']);
    });

    it.each(['attribute', 'media query'])('closes at once with reduced motion (%s)', (source) => {
      if (source === 'attribute') document.documentElement.setAttribute('data-reduce-motion', '');
      else vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce') }));
      const { query, host, fixture } = render();
      query('.full .pn-banner-close').click();
      fixture.detectChanges();
      expect(host.closed).toBe(1);
      expect(query('.full').classList).not.toContain('pn-banner-leaving');
    });

    it('does nothing more when it is destroyed while leaving', () => {
      const { query, update, fixture } = render();
      const onClick = vi.fn();
      update((h) => {
        h.action.set({ label: 'Pay', onClick: vi.fn() });
        h.secondaryAction.set({ label: 'Later', onClick });
      });
      query('.full .pn-banner-action-secondary').click();
      fixture.destroy();
      vi.advanceTimersByTime(1000);
      expect(onClick).not.toHaveBeenCalled();
    });
  });
});
