import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  ViewEncapsulation,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { PnIcon } from '../icon/icon.component';

/** Internal: the group around an avatar, which hides the avatars beyond `max`. */
export interface PnAvatarParent {
  hides(avatar: PnAvatar): boolean;
}
export const PN_AVATAR_PARENT = new InjectionToken<PnAvatarParent>('PN_AVATAR_PARENT');

/**
 * Pane `Avatar`: `<pn-avatar name="…" src="…" size="sm" />`, round for people.
 * Without a photo, or when it does not load, it shows up to two initials, and without a name a person
 * icon. `name` is the accessible name; without it the avatar is decorative.
 * `shape="square"` (spec 3.19.0) is for logos of brands, banks and places: `radius-xs`, the whole picture, initials
 * on `surface-2`, and an empty tile instead of the person icon. In the `pnIcon` slot of a list row it fills the tile.
 */
@Component({
  selector: 'pn-avatar',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
    '[style.display]': 'hidden() ? "none" : null',
  },
  template: `@if (src() && !failed()) {
      <img [src]="src()" alt="" (error)="failed.set(true)" />
    } @else if (letters()) {
      <span aria-hidden="true">{{ letters() }}</span>
    } @else if (shape() === 'circle') {
      <pn-icon name="user" [size]="iconSize()" />
    }`,
})
export class PnAvatar {
  readonly name = input<string>();
  readonly src = input<string>();
  /** Instead of the initials taken from `name`. */
  readonly initials = input<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  /** `circle` for people, `square` for logos of brands, banks and places. */
  readonly shape = input<'circle' | 'square'>('circle');

  private readonly parent = inject(PN_AVATAR_PARENT, { optional: true });
  protected readonly hidden = computed(() => this.parent?.hides(this) ?? false);
  /** A new photo gets a new chance. */
  protected readonly failed = linkedSignal({ source: this.src, computation: () => false });
  protected readonly label = computed(() => this.name()?.trim() ?? '');
  protected readonly letters = computed(
    () =>
      this.initials() ||
      this.label()
        .split(/\s+/)
        .slice(0, 2)
        // Spread by code point: charAt(0) would cut characters outside the basic plane in half.
        .map((word) => [...word][0] ?? '')
        .join('')
        .toUpperCase(),
  );
  protected readonly iconSize = computed(() => ({ sm: 16, md: 20, lg: 28 })[this.size()]);
  protected readonly classes = computed(
    () =>
      `pn-avatar pn-avatar-${this.size()}` + (this.shape() === 'square' ? ' pn-avatar-square' : ''),
  );
}
