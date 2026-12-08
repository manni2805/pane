/** Locks held on the page; overlapping overlays release it only when the last one is gone. */
let locks = 0;
let restore = () => {};

/**
 * Stops the page behind an overlay from scrolling. Returns the function that releases this lock.
 *
 * components.css reserves the scrollbar gutter (`html { scrollbar-gutter: stable }`), so that the page does not jump
 * when it is locked. A fixed overlay cannot paint into that gutter, which left an undimmed strip at the right edge
 * next to the scrim. While locked, the gutter goes to the overlay (`scrollbar-gutter: auto`) and the body is padded by
 * its width instead, so the page still does not move. Where scrollbars overlay the page there is no gutter to hand over.
 */
export function lockScroll(body: HTMLElement): () => void {
  if (locks++ === 0) restore = lock(body);
  return () => {
    if (--locks === 0) restore();
  };
}

function lock(body: HTMLElement): () => void {
  const root = body.ownerDocument.documentElement;
  const view = body.ownerDocument.defaultView;
  const gutter = view ? reservedGutter(root, view) : 0;
  const overflow = body.style.overflow;
  body.style.overflow = 'hidden';
  if (!view || gutter < 0.5) {
    return () => (body.style.overflow = overflow);
  }
  const paddingRight = body.style.paddingRight;
  const rootGutter = root.style.getPropertyValue('scrollbar-gutter');
  const padding = parseFloat(view.getComputedStyle(body).paddingRight) || 0;
  root.style.setProperty('scrollbar-gutter', 'auto');
  body.style.paddingRight = `${Math.round((padding + gutter) * 100) / 100}px`;
  return () => {
    body.style.overflow = overflow;
    body.style.paddingRight = paddingRight;
    root.style.setProperty('scrollbar-gutter', rootGutter);
  };
}

/**
 * Width of the gutter reserved at the side of the page. `clientWidth` of the root does not show it while there is
 * nothing to scroll (Chrome reports the full width), but the root box is laid out without it.
 */
function reservedGutter(root: HTMLElement, view: Window): number {
  const width = root.getBoundingClientRect().width;
  if (!width) return 0; // nothing laid out, e.g. a hidden frame
  const style = view.getComputedStyle(root);
  const margins = (parseFloat(style.marginLeft) || 0) + (parseFloat(style.marginRight) || 0);
  return view.innerWidth - width - margins;
}
