import { DOCUMENT } from '@angular/common';
import {
  DestroyRef,
  ElementRef,
  type Signal,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';

/** Size and type of the chart in real pixels; `width` is 0 until the chart is in the page. */
export interface ChartBox {
  width: number;
  /** `--pn-text-scale` of the page. */
  scale: number;
  /** Font size and line height of the axis labels. */
  tick: number;
  tickLine: number;
  /** Width of a text in pixels; `tabular` gives every digit the width of a 0. */
  textWidth: (text: string, size: number, weight: number, tabular?: boolean) => number;
}

/**
 * Measures the host and follows its width, its font and the text scale. Labels are measured again when the
 * web font has arrived. Call it in an injection context.
 */
export function chartBox(): Signal<ChartBox> {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const doc = inject(DOCUMENT);
  const destroyRef = inject(DestroyRef);
  const box = signal<ChartBox>({
    width: 0,
    scale: 1,
    tick: 11,
    tickLine: 14,
    textWidth: () => 0,
  });

  afterNextRender(() => {
    const context = doc.createElement('canvas').getContext('2d');
    let known = '';
    const read = (again = false) => {
      const style = getComputedStyle(host);
      const width = host.clientWidth;
      const font = style.fontFamily || 'sans-serif';
      const scale = parseFloat(style.getPropertyValue('--pn-text-scale')) || 1;
      const key = [width, scale, font].join('|');
      if (key === known && !again) return;
      known = key;
      const tick = Math.max(11, 11 * scale);
      box.set({
        width,
        scale,
        tick,
        tickLine: Math.max(tick, 14 * scale),
        textWidth: (text, size, weight, tabular = false) => {
          const measured = tabular ? text.replace(/\d/g, '0') : text;
          if (!context) return measured.length * size * 0.6;
          context.font = `${weight} ${size}px ${font}`;
          return context.measureText(measured).width;
        },
      });
    };
    read();

    if (typeof ResizeObserver === 'undefined') {
      const resized = () => read();
      window.addEventListener('resize', resized);
      destroyRef.onDestroy(() => window.removeEventListener('resize', resized));
    } else {
      const observer = new ResizeObserver(() => read());
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    }
    // jsdom has no document.fonts
    const fonts = doc.fonts as FontFaceSet | undefined;
    void fonts?.ready.then(() => {
      if (!destroyRef.destroyed) read(true);
    });
  });
  return box.asReadonly();
}
