import { DestroyRef, inject, signal, type Signal } from '@angular/core';

/** A state that is on for the length of a one-off CSS animation. */
export interface PlayOnce {
  readonly active: Signal<boolean>;
  play(): void;
}

/**
 * Internal: switches a class on for `duration` ms after a press (knob flip, chip pop). Playing again takes the
 * class away for one frame, so that the animation starts anew. Call it in an injection context.
 */
export function playOnce(duration: number): PlayOnce {
  const active = signal(false);
  let frame = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => {
    if (frame) cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = 0;
    active.set(false);
  };
  inject(DestroyRef).onDestroy(stop);
  return {
    active: active.asReadonly(),
    play: () => {
      stop();
      frame = requestAnimationFrame(() => {
        active.set(true);
        timer = setTimeout(() => active.set(false), duration);
      });
    },
  };
}
