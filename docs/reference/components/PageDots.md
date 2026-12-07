# PageDots

Page indicator for image sequences and flows with a few steps.

**Consumer provides:** `count`, `current` (from 0), optionally `glass` when the dots lie over an image. The app builds the paging itself (swiping, snapping).

- For two to seven pages: a product’s image gallery, onboarding. More pages get a counter (“3 of 12”).
- The active dot is longer, not just darker – recognisable without colour.
- Over images with `glass` on thin glass, otherwise freely on `bg` or `surface`, centred below the content.
- Display only. Jumping between pages is done by swiping or “Next”.
