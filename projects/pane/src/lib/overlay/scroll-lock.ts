/** Locks held on the page; overlapping overlays release it only when the last one is gone. */
let locks = 0;
let previous = '';

/** Stops the page behind an overlay from scrolling. Returns the function that releases this lock. */
export function lockScroll(body: HTMLElement): () => void {
  if (locks++ === 0) {
    previous = body.style.overflow;
    body.style.overflow = 'hidden';
  }
  return () => {
    if (--locks === 0) body.style.overflow = previous;
  };
}
