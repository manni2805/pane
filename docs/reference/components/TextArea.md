# TextArea

Multi-line input field for notes, messages and descriptions.

**Consumer provides:** `label`, standard textarea props (`placeholder`, `value`, `onChange`, `rows`, `maxLength`…), optionally `hint`, `error`.

- Same rules as `TextField`: label always visible, placeholder only as an example, errors in `danger` with a warning icon.
- Starts with three lines and can be dragged taller. If more text is expected, increase `rows`.
- If there is a character limit, it goes in the `hint` (“At most 280 characters.”).
- Sits on `bg` or `surface`, not on glass.
