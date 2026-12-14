import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  inject,
  input,
  signal,
} from '@angular/core';

/** How long the announced text stays in the page. */
const CLEAR_MS = 7000;

/**
 * Internal: announces the error of a field that appears while its control has the focus – the focus does not move
 * then, and the description alone (`aria-describedby`) is not read again. Without the focus it stays silent, so a form
 * with several errors does not talk over itself. The text goes after a moment: the visible line below the field is the
 * one to be found when reading on. Works for every field: `<span pnFieldAlert [controlId]="controlId()"
 * [error]="error()"></span>` anywhere in its template, always there, because a live region has to exist before its text.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- a plain <span>, like the hint line a plain <div>
  selector: 'span[pnFieldAlert]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-field-alert', role: 'alert' },
  template: `{{ text() }}`,
})
export class PnFieldAlert {
  readonly error = input<string>();
  /** Id of the native control. */
  readonly controlId = input.required<string>();
  protected readonly text = signal('');

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterRenderEffect((onCleanup) => {
      const error = this.error();
      const root = host.getRootNode() as Document | ShadowRoot;
      const announce = !!error && root.activeElement?.id === this.controlId();
      this.text.set(announce ? error : '');
      if (!announce) return;
      const timer = setTimeout(() => this.text.set(''), CLEAR_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
