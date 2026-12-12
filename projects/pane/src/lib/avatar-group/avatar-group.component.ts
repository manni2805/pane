import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import {
  ɵPN_AVATAR_PARENT as PN_AVATAR_PARENT,
  PnAvatar,
  type ɵPnAvatarParent as PnAvatarParent,
} from '@manni2805/pane/avatar';
import { PnI18n } from '@manni2805/pane/core';

/**
 * Pane `AvatarGroup`: overlapping avatars as direct children; those beyond `max` are summed up as “+3”.
 * `<pn-avatar-group label="Participants" size="sm"><pn-avatar size="sm" name="…" /> …</pn-avatar-group>`.
 * `size` is the size of the sum; give it the size of the avatars.
 */
@Component({
  selector: 'pn-avatar-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: PN_AVATAR_PARENT, useExisting: forwardRef(() => PnAvatarGroup) }],
  host: { class: 'pn-avatar-group', role: 'group', '[attr.aria-label]': 'label() || null' },
  template: `<ng-content />
    @if (extra() > 0) {
      <span [class]="moreClasses()" role="img" [attr.aria-label]="texts().andMore(extra())"
        >+{{ extra() }}</span
      >
    }`,
})
export class PnAvatarGroup implements PnAvatarParent {
  readonly max = input(4, { transform: numberAttribute });
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly label = input<string>();

  private readonly avatars = contentChildren(PnAvatar);
  /** As in the reference, 0 or an invalid number means the default. */
  private readonly limit = computed(() => this.max() || 4);
  private readonly hiddenAvatars = computed(() => new Set(this.avatars().slice(this.limit())));
  protected readonly texts = inject(PnI18n).texts;
  protected readonly extra = computed(() => this.hiddenAvatars().size);
  protected readonly moreClasses = computed(
    () => `pn-avatar pn-avatar-${this.size()} pn-avatar-more`,
  );

  hides(avatar: PnAvatar): boolean {
    return this.hiddenAvatars().has(avatar);
  }
}
