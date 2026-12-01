# Pagination

Pages through long results.

**Consumer provides:** `page` (from 1), `count` (number of pages) and `onChange`; optionally `siblings` (neighbours next to the current page, default 1) and `label` for screen readers.

- Only for `Table` and long result lists on desktop. On phones prefer a “Load more” button at the end of the list.
- First and last page always stay visible, “…” in between. The current page is inverted (`ink` fill, `bg` text), as with `Chip`.
- Below `breakpoint-md` only the arrows remain, with “Page 2 of 12” between them.
- At the start and end the respective arrow is disabled, not hidden. If there is only one page, leave the pagination out.
- Sits `space-4` below the table. Every key is 32px high (`size-control-sm`), its hit area 44px.
