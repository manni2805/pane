# EmptyState

Empty state for lists and areas without content – with the next sensible step.

**Consumer provides:** `title`, optionally `icon`, explanatory text as `children` and `action` (a `Button`, usually `tinted`).

- The title says what is missing: “No appointments yet”. The text says how that changes – one sentence.
- One action that does exactly that. No `filled` if the screen already has a primary action.
- The icon sits in `ink` on an `accent-tint` surface; no illustrations, no emoji.
- Sits centred on `bg` or in a `Card`, never on glass.
- Not for errors: if loading fails, the text says so and the action is called “Try again”.
