import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnDialog } from './dialog.service';

describe('PnDialog.confirm', () => {
  const initialLang = document.documentElement.lang;
  const tick = (ms = 40) => {
    TestBed.inject(ApplicationRef).tick();
    vi.advanceTimersByTime(ms);
    TestBed.inject(ApplicationRef).tick();
  };
  const buttons = () =>
    Array.from(document.querySelectorAll<HTMLButtonElement>('.pn-layer-in .pn-dialog-action'));
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.inject(PnI18n).setLang('de');
  });
  afterEach(() => {
    vi.useRealTimers();
    document.documentElement.lang = initialLang;
  });

  it('asks the question with the safe action first and resolves true on the deed', async () => {
    const answer = TestBed.inject(PnDialog).confirm({
      title: 'Delete appointment?',
      text: 'This cannot be undone.',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      kind: 'destructive',
    });
    tick();
    const dialog = document.querySelector('.pn-dialog')!;
    expect(dialog.querySelector('.pn-dialog-title')?.textContent?.trim()).toBe(
      'Delete appointment?',
    );
    expect(dialog.querySelector('.pn-dialog-text')?.textContent?.trim()).toBe(
      'This cannot be undone.',
    );
    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Cancel', 'Delete']);
    expect(buttons()[1]?.classList).toContain('pn-dialog-action-destructive');
    expect(document.activeElement).toBe(buttons()[0]);
    buttons()[1]!.click();
    tick(400);
    expect(document.querySelector('.pn-dialog')).toBeNull();
    await expect(answer).resolves.toBe(true);
  });

  it('resolves false on the safe action, which has a built-in label, with a primary deed', async () => {
    const answer = TestBed.inject(PnDialog).confirm({ title: 'Senden?', confirmLabel: 'Senden' });
    tick();
    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Abbrechen', 'Senden']);
    expect(buttons()[1]?.classList).toContain('pn-dialog-action-primary');
    expect(document.querySelector('.pn-dialog')?.hasAttribute('aria-describedby')).toBe(false);
    buttons()[0]!.click();
    tick(400);
    await expect(answer).resolves.toBe(false);
  });

  it('resolves false on Escape', async () => {
    const answer = TestBed.inject(PnDialog).confirm({ title: 'Senden?', confirmLabel: 'Senden' });
    tick();
    buttons()[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    tick(400);
    await expect(answer).resolves.toBe(false);
    expect(document.querySelector('.pn-dialog')).toBeNull();
  });
});
