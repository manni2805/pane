import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  type TemplateRef,
} from '@angular/core';
import type { IconName } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIcon } from '../icon/icon.component';
import { asTemplate } from '../util/template-ref';

export interface PnTimelineItem {
  title: string;
  time?: string;
  text?: string;
  /** A built-in `IconName`, an app icon from `PN_ICONS`, or a template with a custom svg. */
  icon?: IconName | (string & {}) | TemplateRef<unknown>;
  /** Without a state the entry is upcoming. At most one entry is `current`. */
  state?: 'done' | 'current' | 'upcoming';
}

/**
 * Pane `Timeline`, a history of events or steps in their order: `<pn-timeline [items]="steps" label="Order status" />`.
 * Display only. The state shows by shape, weight and a word for screen readers, never by colour alone.
 */
@Component({
  selector: 'pn-timeline',
  standalone: true,
  imports: [NgTemplateOutlet, PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: 'pn-timeline:where(:not([hidden])) { display: block; }',
  // role="list": some screen readers drop the list semantics once list-style is none.
  template: `<ol class="pn-timeline" role="list" [attr.aria-label]="label() || null">
    @for (item of entries(); track $index) {
      <li
        class="pn-timeline-item"
        [class]="'pn-timeline-' + item.state"
        [attr.aria-current]="item.state === 'current' ? 'step' : null"
      >
        <span class="pn-timeline-marker" aria-hidden="true">
          @if (item.template) {
            <ng-container [ngTemplateOutlet]="item.template" />
          } @else if (item.icon) {
            <pn-icon [name]="item.icon" [size]="14" />
          } @else if (item.state === 'done') {
            <pn-icon name="check" [size]="14" [strokeWidth]="2.25" />
          } @else if (item.state === 'current') {
            <span class="pn-timeline-dot"></span>
          }
        </span>
        <div class="pn-timeline-body">
          <div class="pn-timeline-title">
            <span class="pn-timeline-sr">{{ i18n.texts()[item.state] + ': ' }}</span>{{
              item.title
            }}
          </div>
          @if (item.time) {
            <div class="pn-timeline-time">{{ item.time }}</div>
          }
          @if (item.text) {
            <div class="pn-timeline-text">{{ item.text }}</div>
          }
        </div>
      </li>
    }
  </ol>`,
})
export class PnTimeline {
  readonly items = input.required<PnTimelineItem[]>();
  /** Name of the list for screen readers. */
  readonly label = input<string>();

  protected readonly i18n = inject(PnI18n);
  protected readonly entries = computed(() =>
    this.items().map(({ icon, state, ...item }) => ({
      ...item,
      state: state ?? 'upcoming',
      icon: typeof icon === 'string' ? icon : null,
      template: asTemplate(icon),
    })),
  );
}
