# Skeleton

Placeholder in the shape of the content that is about to appear.

**Consumer provides:** `variant` (`text` · `block` · `circle`), optionally `width` and `height`. The loading area gets `aria-busy`; the placeholders themselves are invisible to screen readers.

- The placeholders mimic the later layout: the same number of lines, the same image area. That way nothing jumps when the content arrives.
- Text lines of different widths (60 %, 40 %), never a block of bars of equal length.
- They sit on `surface` or `bg`, never on glass.
- Calm pulsing, no travelling shine; with “Reduce motion” they stand still.
- Show them only after about one second of loading (brand book, “Feedback and loading”).
