# Glass

The glass surface all floating elements are built from: fill, background blur, light rim at the top, outer outline and shadow in one.

**When:** only for elements that float *above* the content – navigation, tab bar, toolbars, sheets, controls on media. Content itself (lists, cards, body text) sits on `surface` or `bg`, never on glass.

**Consumer provides:** `material` (`thin` · `regular` · `thick`), optionally `radius` (token step), `floating` for `shadow-float`, children.

- `thin` → small controls over images (only `ink` on it), `regular` → bars, `thick` → sheets and menus with text on them, and bars over full-bleed media.
- Never stack glass on glass. A sheet over a tab bar is fine; a glass button *in* a glass NavBar becomes `plain` or gets `material="thin"`.
- Glass needs something behind it: on an empty `bg` surface it only looks like a light card – that is deliberately subtle.
