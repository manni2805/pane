# Dialog

Confirmation dialog of thick glass for decisions that cannot be undone.

**Consumer provides:** `title` (the question), optional explanatory text as `children`, `actions` (`label`, `onClick`, `kind`: `default` · `primary` · `destructive`), `onClose` for Escape and `open` (true/false). With `open` the system centres the dialog over a `scrim` and fades it in and out; tapping outside deliberately does not close it.

- The title is a question with the object: “Delete appointment?”. The text says what happens and that it is final.
- At most two actions, the safe one first (“Cancel”). It gets focus on open.
- The actions name the deed: “Delete”, not “OK” or “Yes”. `destructive` is `danger` text, never filled red; `primary` at most once.
- Labels stay on one line (3.15.0). If two don’t fit side by side, the actions stack – a label never breaks inside a word.
- Tab stays inside the dialog, Escape calls `onClose`, afterwards focus returns to the trigger. For previews the focus jump can be turned off with `autoFocus={false}`.
- Not for notes without a decision – use `Toast`. Not for forms – use `Sheet`.
