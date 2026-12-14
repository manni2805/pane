import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  numberAttribute,
  output,
} from '@angular/core';
import { PnButton } from '@manni2805/pane/button';
import { PnI18n } from '@manni2805/pane/core';

/** Heading levels of a section; level 1 is the title of the screen in the `NavBar`. */
export type PnSectionLevel = 2 | 3 | 4 | 5 | 6;

/**
 * Pane `SectionHeader` (spec 3.19.0): the header of a section with a title and at most one action.
 * `<pn-section-header title="Savings goals" showAll="savings goals" (showAllClick)="openGoals()" />` or with an
 * action of its own: `<pn-section-header title="Savings rates"><button pnButton pnAction variant="tinted"
 * size="sm">Add savings rate</button></pn-section-header>`.
 * The title is a heading of `level` 2–6 (level 2 in `title-2`, deeper levels in `title-3`). `showAll` names what
 * “Show all” shows; the button gets the screen-reader label “Show all {what}” from `PnI18n`.
 */
@Component({
  selector: 'pn-section-header',
  standalone: true,
  imports: [PnButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // `title` is an input; as an attribute it would also show the native tooltip.
  host: { class: 'pn-section-head', '[attr.title]': 'null' },
  template: `@switch (headingLevel()) {
      @case (3) {
        <h3 [class]="titleClass()">{{ title() }}</h3>
      }
      @case (4) {
        <h4 [class]="titleClass()">{{ title() }}</h4>
      }
      @case (5) {
        <h5 [class]="titleClass()">{{ title() }}</h5>
      }
      @case (6) {
        <h6 [class]="titleClass()">{{ title() }}</h6>
      }
      @default {
        <h2 [class]="titleClass()">{{ title() }}</h2>
      }
    }
    @if (showAll()) {
      <button
        pnButton
        variant="plain"
        size="sm"
        [attr.aria-label]="texts().showAllOf(showAll()!)"
        (click)="showAllClick.emit()"
      >
        {{ texts().showAll }}
      </button>
    }
    <ng-content select="[pnAction]" />`,
})
export class PnSectionHeader {
  readonly title = input.required<string>();
  /** Heading level 2–6 (default 2: a section directly on the page). */
  readonly level = input(2, { transform: numberAttribute });
  /** What “Show all” shows, e.g. “savings goals”; shows the button and completes its screen-reader label. */
  readonly showAll = input<string>();
  readonly showAllClick = output();

  protected readonly texts = inject(PnI18n).texts;
  protected readonly headingLevel = computed<PnSectionLevel>(() => {
    const level = Math.trunc(this.level());
    return (Number.isNaN(level) ? 2 : Math.min(6, Math.max(2, level))) as PnSectionLevel;
  });
  protected readonly titleClass = computed(
    () => `pn-section-title ${this.headingLevel() === 2 ? 't-title-2' : 't-title-3'}`,
  );
}
