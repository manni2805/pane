import { Component, TemplateRef, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnTimeline, type PnTimelineItem } from './timeline.component';

@Component({
  imports: [PnTimeline],
  template: `<ng-template #own><svg class="own"></svg></ng-template>
    <pn-timeline class="app-own" [items]="items()" [label]="label()" />`,
})
class Host {
  readonly own = viewChild.required<TemplateRef<unknown>>('own');
  readonly items = signal<PnTimelineItem[]>([
    { title: 'Paid', time: '12 March, 14:05', text: 'By card.', state: 'done' },
    { title: 'On its way', state: 'current' },
    { title: 'Delivered' },
  ]);
  readonly label = signal<string | undefined>('Order status');
}

function render() {
  TestBed.inject(PnI18n).setLang('en');
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el = (fixture.nativeElement as HTMLElement).querySelector('pn-timeline') as HTMLElement;
  const items = () => Array.from(el.querySelectorAll('ol > li'));
  const marker = (i: number) => items()[i]?.querySelector('.pn-timeline-marker');
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { host: fixture.componentInstance, el, items, marker, update };
}

describe('PnTimeline', () => {
  const initialLang = document.documentElement.lang;
  afterEach(() => (document.documentElement.lang = initialLang));

  it('is a named ordered list that keeps its list role', () => {
    const { el, items, update } = render();
    const list = el.querySelector('ol');
    expect(list?.className).toBe('pn-timeline');
    expect(list?.getAttribute('role')).toBe('list');
    expect(list?.getAttribute('aria-label')).toBe('Order status');
    expect(items()).toHaveLength(3);
    update((h) => h.label.set(undefined));
    expect(list?.hasAttribute('aria-label')).toBe(false);
  });

  it('shows the state by class and shape; without a state an entry is upcoming', () => {
    const { items, marker } = render();
    expect(items().map((i) => i.className)).toEqual([
      'pn-timeline-item pn-timeline-done',
      'pn-timeline-item pn-timeline-current',
      'pn-timeline-item pn-timeline-upcoming',
    ]);
    expect(marker(0)?.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.check);
    expect(marker(0)?.querySelector('svg')?.getAttribute('stroke-width')).toBe('2.25');
    expect(marker(1)?.querySelector('.pn-timeline-dot')).not.toBeNull();
    expect(marker(2)?.childElementCount).toBe(0);
    for (const i of [0, 1, 2]) expect(marker(i)?.getAttribute('aria-hidden')).toBe('true');
  });

  it('marks only the current step with aria-current', () => {
    const { items } = render();
    expect(items().map((i) => i.getAttribute('aria-current'))).toEqual([null, 'step', null]);
  });

  it('says the state in words in both languages', () => {
    const { items, update } = render();
    const titles = () =>
      items().map((i) => i.querySelector('.pn-timeline-title')?.textContent?.trim());
    expect(titles()).toEqual(['Done: Paid', 'Current: On its way', 'Pending: Delivered']);
    expect(items()[0]?.querySelector('.pn-timeline-sr')?.textContent).toBe('Done: ');
    update(() => TestBed.inject(PnI18n).setLang('de'));
    expect(titles()).toEqual(['Erledigt: Paid', 'Aktuell: On its way', 'Ausstehend: Delivered']);
  });

  it('shows time and text only where they are given', () => {
    const { items } = render();
    expect(items()[0]?.querySelector('.pn-timeline-time')?.textContent).toBe('12 March, 14:05');
    expect(items()[0]?.querySelector('.pn-timeline-text')?.textContent).toBe('By card.');
    expect(items()[1]?.querySelector('.pn-timeline-title')).not.toBeNull();
    expect(items()[1]?.querySelector('.pn-timeline-time, .pn-timeline-text')).toBeNull();
  });

  it('takes an icon by name or as a template instead of the shape of the state', () => {
    const { host, marker, update } = render();
    update((h) =>
      h.items.set([
        { title: 'Paid', icon: 'bell', state: 'done' },
        { title: 'Packed', icon: host.own(), state: 'current' },
      ]),
    );
    expect(marker(0)?.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.bell);
    expect(marker(0)?.querySelector('svg')?.getAttribute('width')).toBe('14');
    expect(marker(1)?.querySelector('svg.own')).not.toBeNull();
    expect(marker(1)?.querySelector('.pn-timeline-dot')).toBeNull();
  });
});
