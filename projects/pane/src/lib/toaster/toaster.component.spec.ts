import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { PnToast } from '../toast/toast.service';
import { PnToaster } from './toaster.component';

@Component({ imports: [PnToaster], template: `<pn-toaster [bottom]="bottom()" />` })
class Host {
  readonly bottom = signal<number | string | undefined>(undefined);
}

describe('PnToaster and PnToast', () => {
  let fixture: ComponentFixture<Host>;
  let toasts: PnToast;
  const box = () => document.querySelector<HTMLElement>('.pn-toaster');
  const text = () => document.querySelector('.pn-toaster .pn-toast-text')?.textContent;
  const after = (ms: number) => {
    fixture.detectChanges();
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  };
  beforeEach(() => {
    vi.useFakeTimers();
    toasts = TestBed.inject(PnToast);
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
  });
  afterEach(() => vi.useRealTimers());

  it('shows the toast on the body a moment later and fades it in', () => {
    toasts.show('Saved', { tone: 'success' });
    after(59);
    expect(box()).toBeNull();
    after(1);
    expect(box()?.parentElement).toBe(document.body);
    expect(text()).toBe('Saved');
    expect(box()?.querySelector('.pn-toast-success')).not.toBeNull();
    expect(box()?.classList).not.toContain('pn-layer-in');
    after(40);
    expect(box()?.classList).toContain('pn-layer-in');
  });

  it('keeps the toast 4 seconds, with its text while it fades out', () => {
    toasts.show('Saved');
    after(60);
    after(3999);
    expect(box()?.classList).toContain('pn-layer-in');
    after(1);
    expect(box()?.classList).not.toContain('pn-layer-in');
    expect(text()).toBe('Saved');
    after(380);
    expect(box()).toBeNull();
  });

  it('keeps a toast with an action 8 seconds and closes it after the action', () => {
    const onClick = vi.fn();
    toasts.show('Deleted', { action: { label: 'Undo', onClick } });
    after(60);
    after(7999);
    expect(box()?.classList).toContain('pn-layer-in');
    box()!.querySelector<HTMLButtonElement>('.pn-toast-action')!.click();
    expect(onClick).toHaveBeenCalledOnce();
    after(0);
    expect(box()?.hasAttribute('inert')).toBe(true);
    after(380);
    expect(box()).toBeNull();
  });

  it('takes a duration; Infinity stays until dismiss()', () => {
    toasts.show('Short', { duration: 1000 });
    after(60);
    expect(text()).toBe('Short');
    after(1000);
    after(380);
    expect(box()).toBeNull();
    toasts.show('Long', { duration: Infinity });
    after(60);
    after(60_000);
    expect(text()).toBe('Long');
    toasts.dismiss();
    after(380);
    expect(box()).toBeNull();
  });

  it('replaces the toast with a new one, which gets its full time and a new element', () => {
    const first = toasts.show('One');
    after(60);
    after(3000);
    const element = document.querySelector('.pn-toast');
    expect(toasts.show('Two')).not.toBe(first);
    after(60);
    expect(document.querySelectorAll('.pn-toast')).toHaveLength(1);
    expect(text()).toBe('Two');
    expect(document.querySelector('.pn-toast')).not.toBe(element);
    after(3900);
    expect(box()?.classList).toContain('pn-layer-in');
    after(100);
    expect(box()?.classList).not.toContain('pn-layer-in');
  });

  it('shows a toast that the action itself asks for', () => {
    toasts.show('Deleted', {
      action: { label: 'Undo', onClick: () => toasts.show('Restored') },
    });
    after(60);
    box()!.querySelector<HTMLButtonElement>('.pn-toast-action')!.click();
    after(60);
    expect(text()).toBe('Restored');
  });

  it('drops a toast that is dismissed before it appears', () => {
    toasts.show('Never');
    toasts.dismiss();
    after(60);
    expect(box()).toBeNull();
    toasts.show('Later');
    after(60);
    expect(text()).toBe('Later');
  });

  it('takes the distance from the bottom as a number or a CSS length', () => {
    toasts.show('Saved', { duration: Infinity });
    after(60);
    expect(box()?.style.bottom).toBe('');
    fixture.componentInstance.bottom.set(96);
    after(0);
    expect(box()?.style.bottom).toBe('96px');
    fixture.componentInstance.bottom.set('6rem');
    after(0);
    expect(box()?.style.bottom).toBe('6rem');
  });

  it('stops its timer when the app is destroyed', () => {
    toasts.show('Saved');
    TestBed.resetTestingModule();
    vi.advanceTimersByTime(60);
    expect(toasts.current()).toBeNull();
  });

  it('leaves nothing on the body when it is destroyed', () => {
    toasts.show('Saved');
    after(60);
    expect(box()).not.toBeNull();
    fixture.destroy();
    expect(box()).toBeNull();
  });
});
