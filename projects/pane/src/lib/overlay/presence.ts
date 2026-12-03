import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, effect, inject, signal, untracked, type Signal } from '@angular/core';

/** `pre` is the first frame in the start position, `leaving` the exit motion; `out` renders nothing. */
export type PnPhase = 'out' | 'pre' | 'in' | 'leaving';

/** Length of the exit motion; components.css stays below it. */
export const PN_LEAVE_MS = 380;

/**
 * Phases of an overlay that is presented while `open()` is true. Also an overlay that is created open enters
 * with the motion. On the server it stays `out`: there are no animation frames. Call it in an injection context;
 * port of `usePresence` in components/bundle.js.
 */
export function presence(open: () => boolean): Signal<PnPhase> {
  const phase = signal<PnPhase>('out');
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return phase.asReadonly();
  effect((onCleanup) => {
    if (open()) {
      phase.set('pre');
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => phase.set('in'));
      });
      onCleanup(() => cancelAnimationFrame(frame));
    } else if (untracked(phase) !== 'out') {
      phase.set('leaving');
      const timer = setTimeout(() => phase.set('out'), PN_LEAVE_MS);
      onCleanup(() => clearTimeout(timer));
    }
  });
  return phase.asReadonly();
}
