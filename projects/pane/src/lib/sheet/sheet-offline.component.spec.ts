import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnSheetOffline } from './sheet-offline.component';
import { PnSheetComponent } from './sheet.component';

@Component({
  imports: [PnSheetComponent, PnSheetOffline],
  template: `<pn-sheet title="Edit booking" [autoFocus]="false">
      <p>Groceries</p>
      <p pnActions pnSheetOffline>Saving needs a connection.</p>
      <button pnActions disabled>Save</button>
      <button pnActions>Cancel</button>
    </pn-sheet>
    <div class="pn-sheet-actions">
      <div pnSheetOffline>Offline.</div>
    </div>`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class Host {}

describe('PnSheetOffline', () => {
  afterEach(() => (document.body.innerHTML = ''));

  const setup = () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const line = el.querySelector<HTMLElement>('pn-sheet [pnSheetOffline]')!;
    return { el, line };
  };

  it('shows the reason after a decorative 14 px wifi-off icon', () => {
    const { line } = setup();
    expect(line.classList).toContain('pn-sheet-offline');
    expect(line.textContent?.trim()).toBe('Saving needs a connection.');
    const svg = line.querySelector('svg')!;
    expect(svg.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS['wifi-off']);
    expect(svg.getAttribute('width')).toBe('14');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(line.firstElementChild?.contains(svg)).toBe(true);
  });

  it('sits in the actions bar of the sheet above the buttons', () => {
    const { line } = setup();
    const bar = line.closest('.pn-sheet-actions')!;
    expect(bar).not.toBeNull();
    expect(bar.firstElementChild).toBe(line);
    expect(bar.querySelectorAll('button')).toHaveLength(2);
  });

  it('works on any element, also in the actions of a sheet opened by the service', () => {
    const { el } = setup();
    const own = el.querySelector<HTMLElement>(':scope > .pn-sheet-actions > [pnSheetOffline]')!;
    expect(own.tagName).toBe('DIV');
    expect(own.classList).toContain('pn-sheet-offline');
    expect(own.querySelector('svg')).not.toBeNull();
  });
});
