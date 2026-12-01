# ProgressRing

Progress ring for a single goal that is the focus. As a full circle or a half ring.

**Consumer provides:** `label` for screen readers, `value` and optionally `max` (default 1), `size` (default 64), the content in the centre as `children`. With `shape="half"` the ring becomes a half ring: `size` is the width, the height results from radius plus stroke width.

- For daily goals and key figures with a clear target: steps, savings goal, course progress. Several processes one below the other are `ProgressBar`s.
- The centre shows what defines the goal – briefly: the number that counts (“64%”, “7/10”, without the unit if it sits below) or an icon.
- At most two or three rings side by side; one is better.
- From 96px size the number may be set in `numeral`.
- Half ring (`shape="half"`): for a single goal as the head of a detail page, centred on the card. The content sits centred in the arc and ends flush with the arc ends at the bottom: a large icon (from 56px, e.g. as a tile, about 40 % of the width) or the number. The value also appears as text below (e.g. “83% saved”), because the arc carries no number. The arc runs from the left over the top to the right.
- Motion (since 3.10.0): the ring starts empty and fills when it appears; value changes animate smoothly.
