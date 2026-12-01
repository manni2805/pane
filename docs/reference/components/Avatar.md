# Avatar

A round picture of a person – with initials as a fallback when there is no photo.

**Consumer provides:** `name` (for screen readers and initials), optionally `src`, `size` (`sm` 32 · `md` 40 · `lg` 64). `AvatarGroup` takes several avatars as `children`, optionally `max` (default 4) and `label`.

- Without a photo or when it doesn’t load: up to two initials in `ink` on `accent-tint`. Without a name a person icon.
- `md` in list rows and comments, `sm` in dense lists and groups, `lg` in the profile header.
- `AvatarGroup` overlaps the pictures and sums up the rest as “+3”.
- Only for people. Brands, places and things get square pictures with `radius-xs` or a list icon.
