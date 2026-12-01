# DateField

Input field for date, time or both – opens the device’s date picker.

**Consumer provides:** `label`, `mode` (`date` · `time` · `datetime`), `value`/`onChange` or `defaultValue` in the browser format (`2026-11-12`, `14:30`), optionally `min`, `max`, `hint`, `error`.

- The display follows the device’s language setting (“12.11.2026” in German, “12/11/2026” in British English), 24-hour time. It does not follow `<html lang>` – an app with its own language switch may need its own date dialog (`Calendar` in a `Sheet`).
- Set `min` and `max` when only a range makes sense (no date of birth in the future, no booking in the past).
- For periods two fields side by side: “From” and “To”.
- For a date you know rather than look up (birthday), a `TextField` with an example in the hint is often faster.
