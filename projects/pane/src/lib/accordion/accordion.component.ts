import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
  model,
  type TemplateRef,
} from '@angular/core';
import { PnIcon } from '../icon/icon.component';
import { asTemplate } from '../util/template-ref';

export interface PnAccordionItem {
  title: string | TemplateRef<unknown>;
  content: string | TemplateRef<unknown>;
}

let instances = 0;

/**
 * Pane `Accordion`, expandable sections for content not everyone needs: `<pn-accordion [items]="questions" />`.
 * One section is open at a time; with `multiple` everything stays open. `[(open)]` holds the indexes of the open
 * sections, e.g. `[open]="[0]"` to start with the first one.
 */
@Component({
  selector: 'pn-accordion',
  standalone: true,
  imports: [NgTemplateOutlet, PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // The reference is a <div>; a custom element is inline by default.
  styles: 'pn-accordion:where(:not([hidden])) { display: block; }',
  host: { class: 'pn-acc' },
  template: `@for (item of items(); track $index; let i = $index) {
    <div class="pn-acc-item" [class.pn-acc-open]="isOpen(i)">
      <button
        type="button"
        class="pn-acc-head"
        [id]="id + '-head-' + i"
        [attr.aria-expanded]="isOpen(i)"
        [attr.aria-controls]="id + '-panel-' + i"
        (click)="toggle(i)"
      >
        <span class="pn-acc-title"
          ><ng-container [ngTemplateOutlet]="template(item.title)" />{{ text(item.title) }}</span
        >
        <pn-icon name="chevron-down" [size]="20" />
      </button>
      <div
        role="region"
        [id]="id + '-panel-' + i"
        [attr.aria-labelledby]="id + '-head-' + i"
        [hidden]="!isOpen(i)"
      >
        <div class="pn-acc-body">
          <ng-container [ngTemplateOutlet]="template(item.content)" />{{ text(item.content) }}
        </div>
      </div>
    </div>
  }`,
})
export class PnAccordion {
  readonly items = input.required<PnAccordionItem[]>();
  /** Several sections may be open at once. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Indexes of the open sections. */
  readonly open = model<number[]>([]);

  protected readonly id = `pn-accordion-${++instances}`;

  protected template(value: string | TemplateRef<unknown>): TemplateRef<unknown> | null {
    return asTemplate(value);
  }
  protected text(value: string | TemplateRef<unknown>): string {
    return typeof value === 'string' ? value : '';
  }
  protected isOpen(i: number): boolean {
    return this.open().includes(i);
  }
  protected toggle(i: number): void {
    const others = this.multiple() ? this.open().filter((x) => x !== i) : [];
    this.open.set(this.isOpen(i) ? others : [...others, i]);
  }
}
