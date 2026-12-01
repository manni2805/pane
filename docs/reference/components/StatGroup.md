# StatGroup

A row of key figures: tiles grow with their value and move to the next line when space is short – amounts never wrap.

**Consumer provides:** two to four `Stat` as `children`, optionally `min` (minimum tile width in px, default 200).

- Every tile is at least as wide as its value. If none fits next to it any more, the last one takes the full width of the next line.
- Values in `Stat` always stay on one line, including “+ €2,710.00”. Never shrink the font to make it fit.
- The most important number first. On the phone a single key figure may also stand without a group.
