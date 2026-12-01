# Calendar

Month grid in which you pick a day or a period.

**Consumer provides:** `value` and `onChange` (a day as `YYYY-MM-DD`; with `mode="range"` a period `{ from, to }`), optionally `month` or `defaultMonth` (`YYYY-MM`), `min`, `max`, `isDisabled` for days that can’t be picked, `marked` for days with an entry and `label` for screen readers.

- For picking a day or period when the weekday or free days matter: appointment, holiday, booking. A known date like a birthday is faster to enter in a `DateField`.
- The selection is inverted: `ink` fill, `bg` text. Days between start and end sit on `accent-tint`. Today has a ring in `outline` and is bold – recognisable without colour.
- `marked` puts a dot in `accent` under the number, nothing more. What happens on that day goes in a `List` below the calendar. Screen readers hear “with entry”; with `markedLabel` you name it more precisely (“booked”, “appointment”).
- Days that can’t be picked have `opacity-disabled` and are skipped by the keyboard. `min` and `max` also lock the arrows in the header.
- Sits without a surface of its own on `surface` or `bg`, usually in a `Card`, not on glass. Every day is at least `size-touch` high; the week starts on Monday, only the weeks of the month are shown. Weekday and month names follow `<html lang>` (since 3.17.0).
