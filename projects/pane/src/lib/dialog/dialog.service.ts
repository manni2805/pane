import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  Injectable,
  createComponent,
  inject,
  signal,
} from '@angular/core';
import { PnI18n } from '@manni2805/pane/core';
import { PN_LEAVE_MS } from '@manni2805/pane/internal/overlay';
import { PnDialogComponent, type PnDialogAction } from './dialog.component';

export interface PnConfirmOptions {
  /** The question with the object: “Delete appointment?” */
  title: string;
  /** What happens, and that it is final. */
  text?: string;
  /** Names the deed: “Delete”, not “OK”. */
  confirmLabel: string;
  /** The safe action; default is the built-in text “Cancel”. */
  cancelLabel?: string;
  /** Kind of the deed, default `primary`. */
  kind?: PnDialogAction['kind'];
}

@Component({
  selector: 'pn-dialog-host',
  standalone: true,
  imports: [PnDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<pn-dialog
    [title]="title"
    [actions]="actions"
    [open]="open()"
    (closed)="answer(false)"
    >{{ text }}</pn-dialog
  >`,
})
class PnDialogHost {
  readonly open = signal(true);
  title = '';
  text = '';
  actions: PnDialogAction[] = [];
  answer!: (yes: boolean) => void;
}

/**
 * Asks before something that cannot be undone:
 * `if (await dialog.confirm({ title: 'Delete appointment?', confirmLabel: 'Delete', cancelLabel: 'Cancel', kind: 'destructive' })) …`.
 * Resolves `true` on the deed, `false` on the safe action and on Escape.
 */
@Injectable({ providedIn: 'root' })
export class PnDialog {
  private readonly app = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly i18n = inject(PnI18n);

  confirm(options: PnConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
      const host = createComponent(PnDialogHost, { environmentInjector: this.environmentInjector });
      let answered = false;
      const answer = (yes: boolean) => {
        if (answered) return;
        answered = true;
        resolve(yes);
        host.instance.open.set(false);
        setTimeout(() => host.destroy(), PN_LEAVE_MS);
      };
      host.instance.title = options.title;
      host.instance.text = options.text ?? '';
      host.instance.actions = [
        {
          label: options.cancelLabel ?? this.i18n.texts().cancel,
          onClick: () => answer(false),
        },
        {
          label: options.confirmLabel,
          kind: options.kind ?? 'primary',
          onClick: () => answer(true),
        },
      ];
      host.instance.answer = answer;
      this.app.attachView(host.hostView);
    });
  }
}
