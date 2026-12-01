# MediaTile

Image or video tile with room for floating controls in the corners and a caption.

**Consumer provides:** `src` and `alt` (or your own medium as `media`), optionally `ratio` (default `4 / 3`), `title`, `subtitle` and content for the corners: `topStart`, `topEnd`, `bottomStart`, `bottomEnd`.

- Only glass controls belong in the corners: `IconButton` (save, more), `Chip`, `PageDots` with `glass`. Only `ink` sits on thin glass.
- Title and subtitle sit below the image, not on it – text on photos is never reliably readable.
- Corners `radius-lg`. In a grid two tiles side by side with `space-3` gap, in a feed one per row with `space-6`.
- If the photo is missing or doesn’t load, the tile shows `media`. An `Artwork` with `fill` and `seed` gives every entry its own placeholder there instead of a grey surface.
- `alt` describes what can be seen. Purely decorative images get an empty `alt`.
