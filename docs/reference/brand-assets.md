# Brand assets

Pane's logo and app icons as SVG in [`assets/brand/`](../../assets/brand/). From the specification:

Pane’s logo and app icons as SVG: mark (`pane-mark`), logo with wordmark for light and dark backgrounds (`pane-logo`, `pane-logo-dark`) and an app icon master per accent (`app-icon-petrol`, `-blue`, `-violet`, `-berry`).

- Colours are hard-coded (accent light or dark, wordmark in `ink`) because an SVG file does not inherit tokens. For another accent use that variant’s file; don’t change colours by hand.
- The wordmark is drawn from strokes, not set as text – it needs no font and stays the same when scaled.
- App icons are 1024 × 1024 full-bleed squares without rounding; the mark sits in the safe zone (circle, 66 % of the edge length). The operating system applies the mask.
- Mark not below 16px, logo not below 72px width. Clear space and don’ts are in the README under “Logo and app icon”.

The construction, clear space and don'ts are described in the [brand book](../explanation/brand-book.md) under "Logo and app icon".
