# ActionBar

Glass bar at the bottom edge with the one action that completes the screen.

**Consumer provides:** the action as `children` (usually a `Button` `filled` `lg`), optionally `title` and `subtitle` to its left (e.g. the total price), `material` (default `regular`; `thick` over images). The app pins it to the bottom edge; the space for the home indicator is included.

- For buying, booking, saving at the end of long pages: the action stays reachable while the content scrolls underneath.
- One primary action, at most a second one next to it (`glass`). On the left only what matters for the decision: price, quantity, period.
- Not together with a `TabBar` on the same screen – completion screens have no main navigation.
- The content needs enough space at the bottom so that the last entry sits clear above the bar.
