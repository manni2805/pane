# Rating

Star rating – as a display of an average or as an input from 1 to 5.

**Consumer provides:** for display `value` (decimals too), optionally `showValue` and `count`; for input `onChange` or `defaultValue`. Plus optionally `max` (default 5) and `label`.

- Display: small stars, next to them the number in the format of the language and the count in brackets – “4.6 (128)” / “4,6 (128)”. Without a number stars are too imprecise.
- Input: large stars with a 44px hit area; picked by tap or arrow keys.
- Filled stars in `ink`, empty ones as an outline in `outline` – the accent colour is reserved for actions.
- A rating without a comment is enough; a mandatory text lowers the number of ratings.
