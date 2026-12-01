# Timeline

Shows a history of events or steps in their order.

**Consumer provides:** `items` (`title`, optionally `time`, `text`, `icon` and `state`: `done`, `current` or `upcoming`), optionally `label` for screen readers.

- For order status, history and onboarding steps. A measurable share (“3 of 5 GB”) is a `ProgressBar`, not a timeline.
- The state never depends on colour alone: done items have a tick on `accent`, the current step a dot in an `accent` ring and a bold title, upcoming items an empty ring in `outline` and a title in `ink-muted`.
- At most one entry is `current`. Without `state` an entry counts as upcoming; a pure history without an open step sets all to `done`.
- Keep titles short (“Paid”, “On its way”), date and time in `time`, one sentence of explanation in `text`. Long texts wrap.
- Display only, nothing is tappable. Sits on `surface` or `bg`, `space-5` between entries. If a step leads further, the `Button` goes below the timeline.
