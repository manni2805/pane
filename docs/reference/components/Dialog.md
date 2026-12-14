# Dialog

Confirmation dialog of thick glass for decisions that cannot be undone.

**Consumer provides:** `title` (the question), optional explanatory text as `children`, `actions` (`label`, `onClick`, `kind`: `default` · `primary` · `destructive`), `onClose` for Escape and `open` (true/false). With `open` the system centres the dialog over a `scrim` and fades it in and out; tapping outside deliberately does not close it.

- The title is a question with the object: “Delete appointment?”. The text says what happens and that it is final.
- At most two actions, the safe one first (“Cancel”). It gets focus on open.
- The actions name the deed: “Delete”, not “OK” or “Yes”. `destructive` is `danger` text, never filled red; `primary` at most once.
- Labels stay on one line (3.15.0). If two don’t fit side by side, the actions stack – a label never breaks inside a word.
- Tab stays inside the dialog, Escape calls `onClose`, afterwards focus returns to the trigger. For previews the focus jump can be turned off with `autoFocus={false}`.
- Not for notes without a decision – use `Toast`. Not for forms – use `Sheet`.
- One exception (3.20.0): **signing in again** when the session expired during an input. The decision “sign in and keep the input, or discard it” needs the password, so the dialog holds a short form – only the fields the decision needs (e-mail, already known, and password) – in a native `<form>`; Enter submits it, the submit button is the `primary` action (“Sign in”), the safe action names the consequence (“Discard input”). Field errors appear in the dialog as in a sheet. Because closing would silently lose the input, this dialog may ignore Escape; tapping outside does not close it anyway. For an account with a second factor the same dialog asks for it as a second step (3.21.0): the one-time code replaces e-mail and password, so the dialog never shows more than one step; title, safe action and rules stay, focus moves to the code field, and a `plain` button may switch the field to a recovery code. Everything else that needs input stays a `Sheet`.
