# Sheet

Bottom sheet of thick glass for focused tasks that keep the context visible.

**Consumer provides:** `title`, `onClose`, content, optionally `actions` (the buttons at the bottom edge) and `open` (true/false). With `open` the system takes over the presentation: `scrim` behind it, sliding in from the bottom, closing by tapping outside or swiping the grabber, no scrolling of the page behind it. Without `open` the sheet renders in place (for your own presentation or native sheets).

- Top corners `radius-xl`, grabber always visible. On wide screens at most `size-sheet-max`, centred.
- Focus moves into the sheet on open, Tab stays inside, Escape calls `onClose`; on close focus returns to the trigger.
- Motion (3.7.0): the sheet flies in from the bottom and springs back slightly. When dragging the grabber the glass stretches along the pull and springs back on release. A sheet that is only mounted on open flies in too. With reduced motion only fading.
- The height follows the content up to at most 90 % of the screen; beyond that the sheet scrolls. There are no fixed detents (half/full).
- From 840px width a presented sheet appears as a centred window with four rounded corners, without grabber and without swiping.
- One task per sheet, primary action as `filled` `lg` `block` at the bottom.
- `actions` (3.15.0): the buttons at the bottom edge stay visible while the sheet scrolls. A glass surface with a fine line sits behind them only when more content follows below. Without the property the same works with an element of the class `pn-sheet-actions` at the end of the content.
- The focused field is never hidden behind the buttons (3.22.0, WCAG 2.4.11): a presented sheet reserves the real height of its actions – one or several buttons, the offline line, larger text, a label on two lines – and scrolls a control that gets the focus above them, a field together with its label and two lines of hint or error. This holds for `actions` and for `pn-sheet-actions` in the content, also when the buttons appear or change while the field has the focus. Apps set nothing for it. If an app scrolls a sheet rendered in place by itself, it keeps that room itself.
- Several buttons at the bottom stack and are all `lg` + `block`: primary action first, below it e.g. `destructive` (“Delete order”) or `plain` (“Cancel”). Never a smaller button under a large one.
- Offline (3.16.0): if the app cannot save, a line with `wifi-off` and the reason sits above the buttons and the primary action is `disabled`; `plain` buttons stay.
- The offline line (3.18.0) is an element of the class `pn-sheet-offline`, first in the actions: `wifi-off` at 14px and the reason in `footnote`, `ink-muted`, like a field hint. It scrolls with the buttons. Give it an `id` and point the disabled primary action at it with `aria-describedby`, so that a screen reader names the reason at the button.
