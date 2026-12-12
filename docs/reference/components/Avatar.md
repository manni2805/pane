# Avatar

A round picture of a person – with initials as a fallback when there is no photo. Square for logos (3.19.0).

**Consumer provides:** `name` (for screen readers and initials), optionally `src`, `size` (`sm` 32 · `md` 40 · `lg` 64), `shape` (`circle` default · `square`). `AvatarGroup` takes several avatars as `children`, optionally `max` (default 4) and `label`.

- Without a photo or when it doesn’t load: up to two initials in `ink` on `accent-tint`. Without a name a person icon.
- `md` in list rows and comments, `sm` in dense lists and groups, `lg` in the profile header.
- `AvatarGroup` overlaps the pictures and sums up the rest as “+3”.
- Round only for people. Brands, banks, places and things get `shape="square"` or a list icon.
- Square (3.19.0): corners `radius-xs`; the picture is shown whole (`contain`), e.g. a bank logo; without a picture or when it doesn’t load up to two initials in `ink` on `surface-2` – neutral, not the accent, so that a logo tile also holds on a selected row. Without a name the tile stays empty (no person icon). In a list row it fills the icon tile.
