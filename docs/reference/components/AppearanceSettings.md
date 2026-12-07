# AppearanceSettings

Appearance settings in one list group: at the top the accent colour (four colour dots: petrol, blue, violet, berry; in English the petrol dot is labelled “Teal”), below it the switch for softer chart colours with colour dots and the note “Lower contrast”.

**Consumer provides:** a place in the settings; optionally `accentKey` and `paletteKey` (e.g. `"pane-accent"`, `"pane-palette"`) so the choice persists; `onAccentChange(value)` with `'petrol' | 'blue' | 'violet' | 'berry'` and `onPaletteChange(value)` with `'standard' | 'soft'`.

- Sets `data-accent="blue"`, `"violet"` or `"berry"` on `<html>`; for petrol the attribute is absent. This switches `accent`, `on-accent`, `accent-soft` and `accent-tint`, and with them the focus ring. The first data colour is in the hue of the accent, the others follow in an order that keeps neighbouring colours apart even with red-green deficiency. Status colours, text and surfaces stay.
- Sets `data-palette="soft"` like [PaletteSwitch](PaletteSwitch.md); both can be combined (soft colours in the hue of the chosen accent). The contrast note belongs to the component and is not hidden.
- Opt-in: petrol and the high-contrast data colours are the default. The app never switches the accent by itself.
- Without `accent` or `palette` the component manages its state itself and on start reads first the attribute, then storage, then `defaultAccent` or `defaultPalette`. With a value and `onAccentChange` / `onPaletteChange` it is controlled; `apply={false}` only reports and leaves the attributes to the app.
- With `accentKey`, petrol as the default stays without an entry; if `defaultAccent` is another accent, “petrol” is stored too so that the choice overrides the default.
- `accents={['petrol', 'berry']}` shows only a selection of the four accents.
- The colour dots are a radio group: one tab stop, arrow keys switch (Home/End jump), the choice also shows a ring, not only colour. Each dot is 28px with a 44px touch area. The dots always show their variant’s colour, even when another accent is active.
- The attribute may also sit on a region of the page (`<section data-accent="berry">`), e.g. for a comparison in a preview.
