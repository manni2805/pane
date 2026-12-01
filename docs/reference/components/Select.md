# Select

Selection field for one option out of a longer list – opens the device’s picker.

**Consumer provides:** `label`, `options` (`value`, `label`), `value`/`onChange` or `defaultValue`, optionally `placeholder`, `hint`, `error`, `icon`. `onChange` receives the chosen value.

- From about seven options or when space is short. Two to six options that need explaining are a `RadioGroup`, two to five short ones a `Segmented`. Several values: `MultiSelect`.
- The placeholder says what is chosen (“Choose country”) and is not an option itself.
- Options in an expected order: alphabetical, by size or by frequency – never random.
- Same rules as `TextField`: label always visible, errors in `danger` with a warning icon. Sits on `bg` or `surface`.
