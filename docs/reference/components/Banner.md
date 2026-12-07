# Banner

A note in the content that stays until the state changes.

**Consumer provides:** text as `children`, optionally `title`, `tone` (`info` · `success` · `warning` · `danger`), `action` (`label`, `onClick`), `secondaryAction` and `onClose` if it may be dismissed.

- For states, not events: offline, payment failed, trial ends in 3 days. An event (“Saved”) is a `Toast`.
- Sits at the top of the content below the `NavBar` or directly above what it concerns. At most one per screen.
- The text says what is going on and what to do; the action does exactly that.
- `secondaryAction` (since 3.3.0) sits next to `action`, in a muted colour: for postponing (“Ignore”, “Later”). The main action stays `action`; without `action` there is no second one either.
- The tone is in the icon and the word, the surface stays `surface` – no coloured boxes.
- `danger` is announced to screen readers immediately. Offer dismissing only if the note is not needed afterwards.
