import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { PnDialogComponent, type PnDialogAction } from './dialog.component';

@Component({
  imports: [PnDialogComponent],
  template: `<button id="opener">Delete</button>
    <pn-dialog
      title="Delete appointment?"
      [actions]="actions"
      [open]="open()"
      [autoFocus]="autoFocus()"
      (closed)="closedCount = closedCount + 1"
    >
      @if (text()) {
        <span>This is <a href="#terms">final</a>.</span>
      }
    </pn-dialog>`,
})
class Host {
  readonly open = signal<boolean | undefined>(undefined);
  readonly autoFocus = signal(true);
  readonly text = signal(true);
  closedCount = 0;
  clicked: string[] = [];
  readonly actions: PnDialogAction[] = [
    { label: 'Cancel', onClick: () => this.clicked.push('cancel') },
    { label: 'Move', kind: 'primary' },
    { label: 'Delete', kind: 'destructive', onClick: () => this.clicked.push('delete') },
  ];
}

@Component({
  imports: [PnDialogComponent],
  template: `<pn-dialog [actions]="actions" [autoFocus]="false"
    ><em pnTitle>Delete “Rent”?</em></pn-dialog
  >`,
})
class SlotHost {
  readonly actions: PnDialogAction[] = [{ label: 'Cancel' }];
}

const dialog = () => document.querySelector<HTMLElement>('.pn-dialog')!;
const buttons = () => Array.from(dialog().querySelectorAll('button'));
const press = (el: Element, key: string) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

describe('PnDialogComponent', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  beforeEach(() => {
    vi.useFakeTimers();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => vi.useRealTimers());

  const present = () => {
    host.open.set(false);
    fixture.detectChanges();
    document.getElementById('opener')!.focus();
    host.open.set(true);
    fixture.detectChanges();
    vi.advanceTimersByTime(40);
    fixture.detectChanges();
  };

  it('is an alertdialog of thick glass, named by the question and described by the text', () => {
    expect(Array.from(dialog().classList).sort()).toEqual([
      'pn-dialog',
      'pn-float',
      'pn-glass',
      'pn-glass-thick',
    ]);
    expect(dialog().getAttribute('role')).toBe('alertdialog');
    expect(dialog().getAttribute('aria-modal')).toBe('true');
    const title = document.getElementById(dialog().getAttribute('aria-labelledby')!);
    expect(title?.matches('h2.pn-dialog-title')).toBe(true);
    expect(title?.textContent?.trim()).toBe('Delete appointment?');
    const text = document.getElementById(dialog().getAttribute('aria-describedby')!);
    expect(text?.classList).toContain('pn-dialog-text');
    expect(text?.textContent?.trim()).toBe('This is final.');
    expect(dialog().closest('pn-dialog')?.hasAttribute('title')).toBe(false);
  });

  it('takes the question as a slot', () => {
    fixture.destroy();
    const slot = TestBed.createComponent(SlotHost);
    slot.detectChanges();
    const title = document.getElementById(dialog().getAttribute('aria-labelledby')!);
    expect(title?.querySelector('em')?.textContent).toBe('Delete “Rent”?');
  });

  it('has no description and no gap without a text', () => {
    host.text.set(false);
    fixture.detectChanges();
    expect(dialog().hasAttribute('aria-describedby')).toBe(false);
    expect(dialog().querySelector<HTMLElement>('.pn-dialog-text')?.style.display).toBe('none');
  });

  it('renders the actions in order with their kind and calls onClick', () => {
    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Cancel', 'Move', 'Delete']);
    expect(buttons().map((b) => b.className)).toEqual([
      'pn-dialog-action',
      'pn-dialog-action pn-dialog-action-primary',
      'pn-dialog-action pn-dialog-action-destructive',
    ]);
    expect(buttons().every((b) => b.type === 'button')).toBe(true);
    buttons()[0]?.click();
    buttons()[1]?.click();
    buttons()[2]?.click();
    expect(host.clicked).toEqual(['cancel', 'delete']);
  });

  it('focuses the safe action, also when the text contains a link', () => {
    present();
    expect(document.activeElement).toBe(buttons()[0]);
  });

  it('presents itself centred over a scrim; a tap outside does not close it, Escape does', () => {
    present();
    const layer = document.querySelector<HTMLElement>('.pn-layer.pn-layer-dialog.pn-layer-in')!;
    expect(layer.parentElement).toBe(document.body);
    expect(document.body.style.overflow).toBe('hidden');
    layer.querySelector<HTMLElement>('.pn-layer-scrim')!.click();
    expect(host.closedCount).toBe(0);
    press(buttons()[0]!, 'Escape');
    expect(host.closedCount).toBe(1);
  });

  it('keeps Tab inside and returns the focus to the trigger', () => {
    present();
    buttons()[2]!.focus();
    press(buttons()[2]!, 'Tab');
    expect(document.activeElement?.tagName).toBe('A');
    host.open.set(false);
    fixture.detectChanges();
    vi.advanceTimersByTime(380);
    fixture.detectChanges();
    expect(dialog()).toBeNull();
    expect(document.activeElement?.id).toBe('opener');
  });

  it('leaves the focus alone with [autoFocus]="false"', () => {
    host.autoFocus.set(false);
    present();
    expect(dialog()).not.toBeNull();
    expect(document.activeElement?.id).toBe('opener');
  });
});
