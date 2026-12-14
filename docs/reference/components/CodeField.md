# CodeField

Field for a one-time code, e.g. the six digits of an authenticator app or from a text message (3.22.0).

**Consumer provides:** `label`, `value` with `onChange`, optionally `length` (default 6), `hint`, `error`, `disabled`, `name`, `enterkeyhint` and `onCompleted`.

- One native input, not one box per digit: pasting, password managers, the code suggestion of the phone and screen readers work with a single field. Boxes would have to rebuild all of that, and a screen reader would announce six fields.
- Looks like a `TextField` and follows its rules for label, hint and error. The digits are easy to compare: tabular figures with `space-1` between them.
- Only digits stay, when typing as well as when pasting: “123 456” becomes “123456”. Full-width, Arabic and Persian digits count and become 0–9. The caret stays where the user corrects.
- A digit that does not fit never pushes out another one: the result would be a code the user never entered, and an app that submits it loses one of few attempts.
  - A digit typed into a complete code is refused; value and caret stay, also after an input method has finished. Over selected digits it replaces them as usual.
  - A pasted complete code replaces everything, wherever the caret is. If the pasted text has more digits, the first `length` count.
  - A shorter paste that does not fit is refused as a whole.
  - A value that a password manager or the browser fills in as a whole keeps its first `length` digits.
- The value is a string; leading zeros stay.
- The phone shows the numeric keyboard and offers the code it has received (`inputmode="numeric"`, `autocomplete="one-time-code"`).
- `onCompleted` reports the code when the user enters the last digit, once for every complete code; a value set by the app does not count. The app may submit then, but always keeps a visible button: not everyone notices that something was sent by itself, and after an error there has to be a way to try again.
- An error that appears while the field has the focus is also announced, because the focus does not move and a screen reader would stay silent. Without the focus nothing is announced, so that a form with several errors does not talk over itself; the error is read with the field when the user gets there. Take the error away when the user tries again, so that the same error is announced a second time, and do not disable the field while the code is checked, or it loses the focus.
- Not for recovery codes – they have letters, so use a `TextField`. Countdown, “Send again” and submitting belong to the app.
