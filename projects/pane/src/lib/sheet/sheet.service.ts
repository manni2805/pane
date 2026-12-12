import { NgComponentOutlet } from '@angular/common';
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  Injectable,
  InjectionToken,
  Injector,
  createComponent,
  inject,
  signal,
  type Type,
} from '@angular/core';
import { PN_LEAVE_MS } from '@manni2805/pane/internal/overlay';
import { PnSheetComponent } from './sheet.component';

/** The `data` of `PnSheet.open()`, for the opened component: `inject(PN_SHEET_DATA) as Booking`. */
export const PN_SHEET_DATA = new InjectionToken<unknown>('PN_SHEET_DATA');

export interface PnSheetOptions {
  title?: string;
}

/** Handle of an opened sheet, for the caller and (injected) for the opened component. */
export class PnSheetRef<R = unknown> {
  /** Result of `close()`, `undefined` when the user closed the sheet. */
  readonly closed: Promise<R | undefined>;
  private resolve!: (result: R | undefined) => void;
  private done = false;

  constructor(private readonly onClose: () => void) {
    this.closed = new Promise((resolve) => (this.resolve = resolve));
  }

  close(result?: R): void {
    if (this.done) return;
    this.done = true;
    this.resolve(result);
    this.onClose();
  }
}

@Component({
  selector: 'pn-sheet-host',
  standalone: true,
  imports: [NgComponentOutlet, PnSheetComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<pn-sheet [title]="title" [open]="open()" (closed)="ref.close()">
    <ng-container [ngComponentOutlet]="content" [ngComponentOutletInjector]="injector" />
  </pn-sheet>`,
})
class PnSheetHost {
  readonly open = signal(true);
  title = '';
  content!: Type<unknown>;
  injector!: Injector;
  ref!: PnSheetRef;
}

/**
 * Opens sheets from code: `sheet.open(EditBooking, { id: 7 }, { title: 'Edit booking' })`. The component injects
 * `PN_SHEET_DATA` and `PnSheetRef`. Buttons at the bottom edge sit in an element of the class `pn-sheet-actions`
 * at the end of its template.
 */
@Injectable({ providedIn: 'root' })
export class PnSheet {
  private readonly app = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);

  open<R = unknown>(
    component: Type<unknown>,
    data?: unknown,
    options: PnSheetOptions = {},
  ): PnSheetRef<R> {
    const host = createComponent(PnSheetHost, { environmentInjector: this.environmentInjector });
    const ref = new PnSheetRef<R>(() => {
      host.instance.open.set(false);
      setTimeout(() => host.destroy(), PN_LEAVE_MS);
    });
    host.instance.title = options.title ?? '';
    host.instance.content = component;
    host.instance.ref = ref as PnSheetRef;
    host.instance.injector = Injector.create({
      parent: this.environmentInjector,
      providers: [
        { provide: PN_SHEET_DATA, useValue: data },
        { provide: PnSheetRef, useValue: ref },
      ],
    });
    this.app.attachView(host.hostView);
    return ref;
  }
}
