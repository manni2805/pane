import { ApplicationRef, Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_SHEET_DATA, PnSheet, PnSheetRef } from './sheet.service';

@Component({
  template: `<button id="save" (click)="ref.close(data.id + 1)">{{ data.id }}</button>`,
})
class Edit {
  readonly data = inject(PN_SHEET_DATA) as { id: number };
  readonly ref = inject<PnSheetRef<number>>(PnSheetRef);
}

describe('PnSheet', () => {
  const tick = (ms = 40) => {
    TestBed.inject(ApplicationRef).tick();
    vi.advanceTimersByTime(ms);
    TestBed.inject(ApplicationRef).tick();
  };
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('opens a component with its data in a presented sheet', () => {
    const ref = TestBed.inject(PnSheet).open(Edit, { id: 7 }, { title: 'Edit booking' });
    tick();
    const sheet = document.querySelector('.pn-layer-in .pn-sheet')!;
    expect(sheet.querySelector('.pn-sheet-title')?.textContent?.trim()).toBe('Edit booking');
    expect(sheet.querySelector('#save')?.textContent).toBe('7');
    ref.close();
    tick(400);
  });

  it('resolves with the result and removes the sheet after the motion', async () => {
    const ref = TestBed.inject(PnSheet).open<number>(Edit, { id: 7 });
    tick();
    document.getElementById('save')!.click();
    tick(100);
    expect(document.querySelector('.pn-sheet')).not.toBeNull();
    tick(400);
    expect(document.querySelector('.pn-sheet')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    await expect(ref.closed).resolves.toBe(8);
  });

  it('resolves with undefined when the user closes the sheet; a later close() changes nothing', async () => {
    const ref = TestBed.inject(PnSheet).open<number>(Edit, { id: 7 });
    tick();
    document.querySelector<HTMLElement>('.pn-layer-scrim')!.click();
    tick(400);
    ref.close(3);
    expect(document.querySelector('.pn-sheet')).toBeNull();
    await expect(ref.closed).resolves.toBeUndefined();
  });
});
