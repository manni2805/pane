import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnBadge, type PnBadgeTone } from './badge.component';

@Component({
  imports: [PnBadge],
  template: `<pn-badge [tone]="tone()">{{ text() }}</pn-badge>`,
})
class Host {
  readonly tone = signal<PnBadgeTone>('neutral');
  readonly text = signal('Planned');
}

@Component({ imports: [PnBadge], template: '<pn-badge>Planned</pn-badge>' })
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class BareHost {}

function render(tone: PnBadgeTone = 'neutral') {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.tone.set(tone);
  fixture.detectChanges();
  const host = fixture.nativeElement.querySelector('pn-badge') as HTMLElement;
  return { fixture, host };
}

const iconPath = (host: HTMLElement) => host.querySelector('svg path')?.getAttribute('d');

describe('PnBadge', () => {
  it('is neutral by default: the base class only and no icon', () => {
    const fixture = TestBed.createComponent(BareHost);
    fixture.detectChanges();
    const host = fixture.nativeElement.querySelector('pn-badge') as HTMLElement;
    expect(host.className).toBe('pn-badge');
    expect(host.querySelector('svg')).toBeNull();
    expect(host.textContent?.trim()).toBe('Planned');
  });

  it('shows the accent tone without an icon', () => {
    const { host } = render('accent');
    expect([...host.classList].sort()).toEqual(['pn-badge', 'pn-badge-accent']);
    expect(host.querySelector('svg')).toBeNull();
  });

  it.each([
    ['success', 'check'],
    ['warning', 'alert'],
    ['danger', 'error'],
  ] as const)('brings the icon of the status tone %s', (tone, icon) => {
    const { host } = render(tone);
    expect(host.classList).toContain(`pn-badge-${tone}`);
    expect(iconPath(host)).toBe(PN_ICON_PATHS[icon]);
  });

  it('draws the icon 12 px, with a stronger stroke and hidden from assistive technology', () => {
    const svg = render('success').host.querySelector('svg');
    expect(svg?.getAttribute('width')).toBe('12');
    expect(svg?.getAttribute('stroke-width')).toBe('2.25');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
  });

  it('replaces class and icon when the tone changes', () => {
    const { fixture, host } = render('success');
    fixture.componentInstance.tone.set('danger');
    fixture.componentInstance.text.set('Overdue');
    fixture.detectChanges();
    expect([...host.classList].sort()).toEqual(['pn-badge', 'pn-badge-danger']);
    expect(iconPath(host)).toBe(PN_ICON_PATHS.error);
    expect(host.textContent?.trim()).toBe('Overdue');
    fixture.componentInstance.tone.set('neutral');
    fixture.detectChanges();
    expect(host.className).toBe('pn-badge');
    expect(host.querySelector('svg')).toBeNull();
  });

  it('keeps classes set on the host', () => {
    @Component({
      imports: [PnBadge],
      template: '<pn-badge class="mine" tone="success">Paid</pn-badge>',
    })
    // eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
    class ClassHost {}
    const fixture = TestBed.createComponent(ClassHost);
    fixture.detectChanges();
    const host = fixture.nativeElement.querySelector('pn-badge') as HTMLElement;
    expect([...host.classList].sort()).toEqual(['mine', 'pn-badge', 'pn-badge-success']);
  });
});
