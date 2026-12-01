# Amount

Large money amount with quieter cents. The euro amount carries the weight, the decimals step back.

**Consumer provides:** the fully formatted amount as a string (`children` or `value`, e.g. `"€12,200.67"`, `"+€150.00"` or in German `"12.200,67 €"`) and optionally `decimal`. Without `decimal` the decimal separator follows `<html lang>` (since 3.17.0): `en` → `.`, otherwise `,`.

- Only for large numbers: total balance, `Stat`, hero amounts on detail pages. The cents, including the currency, are 60 % size on the same baseline, semibold and muted.
- Amounts in lists, card rows, tables and input fields stay normal. There every digit should look the same; muted cents make lists restless (fixed since 3.5.1).
- Muted means: opacity on the inherited colour. On `ink` it looks grey; coloured +/− amounts keep their hue. With increased contrast or `data-reduce-transparency` muted less strongly.
- A string without cents (`"€12,200"`, `"62%"`) stays unchanged.
- `Stat` puts a string value into `Amount` itself.
- For screen readers the amount stays one continuous text.
