# Artwork

An abstract picture of a few shapes in the system colours – used where a photo is missing.

**Consumer provides:** `seed` (an ID or a name: the same value always gives the same picture) or a fixed `variant` (`dune` · `shore` · `nook` · `stack` · `orbit` · `arch`), optionally `flip`, `ratio` (default `4 / 3`), `fill` and `label`.

- As a placeholder image in a `MediaTile`: `media` with `fill` shows when there is no photo or the photo does not load. With `seed` every entry gets its own, always identical picture – six motifs, each also mirrored.
- As a cover for things without a photo: collections, categories, projects, playlists. As the picture of an onboarding slide in a `Carousel` or above an empty state, then with a fixed `variant`.
- Pure decoration: the shapes mean nothing and show nothing. Without `label` screen readers skip the picture; set `label` only if it stands for something (“Cover of the collection Summer”).
- Colours are `accent`, `accent-tint`, `ink` and a warm tone from `warning` at 55 % opacity. This is the only place where a status colour decorates – in both themes from the tokens, never with custom colours.
- No text directly on the picture. Only glass controls sit on top, as in the `MediaTile`; titles go below.
- Not for people (use `Avatar` with initials), not as a loading state (use `Skeleton`) and not as the background of whole pages.
