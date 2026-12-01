# Toast

Short feedback on thick glass that disappears by itself.

**Consumer provides:** text as `children` (one sentence), optionally `tone` (`neutral` · `info` · `success` · `warning` · `danger`) and `action` (`label`, `onClick`). Normally put one `Toaster` in the app and show toasts with `Pane.toast("Appointment saved", { tone, action })`: the system fades them in at the bottom, keeps them for 4 seconds (with an action 8) and fades them out. If a `TabBar` lies underneath, set `Toaster bottom` to `size-tabbar` + `space-6`.

- Confirms what just happened: “Appointment saved”, “Link copied”. For decisions use the `Dialog`.
- At most one action, as a verb: “Undo”, “Send again”.
- Tones bring their icon – colour is never the only signal. `danger` is announced to screen readers immediately, everything else politely.
- Only one toast at a time; a new one replaces the old one.
- If a `Sheet` is open on the phone, the toast appears at the top so that it does not cover the sheet’s primary action.
- If the same action closes the sheet (“Save”), the toast appears at the bottom straight away: `Pane.toast()` shows it with a short delay, the sheet is closed by then. First `onClose`/`open=false`, `toast()` in the same step.
