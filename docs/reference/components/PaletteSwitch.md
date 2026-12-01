# PaletteSwitch

Setting for the soft data colours: a switch in a list group, below it six colour dots as a preview and the note “Lower contrast”.

**Consumer provides:** a place in the settings (group “Appearance”), optionally `storageKey` (e.g. `"pane-palette"`) so the choice persists; `header` for the group header; `onChange(value)` with `'standard'` or `'soft'`.

- Sets `data-palette="soft"` on `<html>` and removes it again. Only `data-1` to `data-6` change (`data-soft-1` to `-6`); text, controls and status colours stay.
- Opt-in: the high-contrast data colours are always the default. The app never turns the soft palette on by itself.
- The contrast note belongs to the component and is not hidden – the soft colours are below the 3:1 WCAG requires for graphics (light from 2.3:1, dark from 3.3:1).
- Without `value` the component manages its state itself and on start reads first the attribute, then storage, then `defaultValue`. With `value` and `onChange` it is controlled; `apply={false}` only reports and leaves the attribute to the app.
- The attribute may also sit on a region of the page (`<section data-palette="soft">`), e.g. for a comparison in a preview.
