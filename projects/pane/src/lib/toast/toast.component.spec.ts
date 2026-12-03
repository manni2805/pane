import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnToastComponent, type PnToastAction, type PnToastTone } from './toast.component';

@Component({
  imports: [PnToastComponent],
  template: `<pn-toast class="own" [tone]="tone()" [action]="action()"
    >Appointment saved</pn-toast
  >`,
})
class Host {
  readonly tone = signal<PnToastTone>('neutral');
  readonly action = signal<PnToastAction | undefined>(undefined);
}

describe('PnToastComponent', () => {
  const render = () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const toast = fixture.nativeElement.querySelector('pn-toast') as HTMLElement;
    const update = (change: (h: Host) => void) => {
      change(fixture.componentInstance);
      fixture.detectChanges();
    };
    return { toast, update };
  };

  it('is a thick floating glass status with the text and neither icon nor action', () => {
    const { toast } = render();
    expect(Array.from(toast.classList).sort()).toEqual([
      'own',
      'pn-float',
      'pn-glass',
      'pn-glass-thick',
      'pn-toast',
    ]);
    expect(toast.getAttribute('role')).toBe('status');
    expect(toast.querySelector('.pn-toast-text')?.textContent).toBe('Appointment saved');
    expect(toast.querySelector('.pn-toast-icon, button')).toBeNull();
  });

  it('brings the icon of the tone and announces only danger immediately', () => {
    const { toast, update } = render();
    const icons = {
      info: PN_ICON_PATHS.info,
      success: PN_ICON_PATHS['check-circle'],
      warning: PN_ICON_PATHS.alert,
      danger: PN_ICON_PATHS.error,
    };
    for (const [tone, path] of Object.entries(icons)) {
      update((h) => h.tone.set(tone as PnToastTone));
      const icon = toast.querySelector('.pn-toast-icon')!;
      expect(icon.classList, tone).toContain(`pn-toast-${tone}`);
      expect(icon.querySelector('path')?.getAttribute('d'), tone).toBe(path);
      expect(toast.getAttribute('role'), tone).toBe(tone === 'danger' ? 'alert' : 'status');
    }
  });

  it('calls the action', () => {
    const { toast, update } = render();
    const onClick = vi.fn();
    update((h) => h.action.set({ label: 'Undo', onClick }));
    const button = toast.querySelector<HTMLButtonElement>('button.pn-toast-action')!;
    expect(button.type).toBe('button');
    expect(button.textContent?.trim()).toBe('Undo');
    button.click();
    expect(onClick).toHaveBeenCalledOnce();
  });
});
