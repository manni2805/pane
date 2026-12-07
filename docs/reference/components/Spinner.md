# Spinner

Loading indicator for waits whose duration or result shape is unknown.

**Consumer provides:** optionally `size` (default 24) and `label` for screen readers (default “Loading” / “Lädt” depending on `<html lang>`).

- Show it only when it takes longer than about one second. If the shape of the content is known, prefer `Skeleton`.
- In `accent` on `bg` or `surface`; in a `Button` with `loading` it takes the text colour.
- Never several spinners on one screen – one for the area that is loading.
- With “Reduce motion” it pulses instead of spinning.
