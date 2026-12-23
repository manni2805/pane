import { EdgeScroll } from './edge-scroll';

/** From here on a press is a drag and no tap. */
const THRESHOLD = 6;
/** How far a row can be pulled over the ends of the list. */
const RUBBER = 6;

export interface RowDragOptions {
  /** The press on the handle. */
  event: PointerEvent;
  handle: HTMLElement;
  /** The positioned element around the rows. */
  body: HTMLElement;
  rows: readonly HTMLElement[];
  from: number;
  /** The press became a drag. */
  started: () => void;
  /** Released over the place `to`, or cancelled with `null`. Not called for a tap. The rows are still displaced. */
  ended: (to: number | null) => void;
}

/**
 * Internal: one press on a handle until it is over. The row follows the pointer with `translate`, the rows it passes
 * make room; the DOM keeps its order. The listeners are on the document, so that the drag goes on without pointer
 * capture and ends in any case, even if the handle is gone.
 */
export class RowDrag {
  moving = false;

  private readonly off = new AbortController();
  private readonly boxes: { top: number; height: number }[];
  /** Pointer in the window, and where in the list it was pressed. */
  private y: number;
  private readonly start: number;
  private to: number;
  private scroll: EdgeScroll | null = null;

  constructor(private readonly options: RowDragOptions) {
    const { event, body, rows, from } = options;
    this.boxes = rows.map((row) => ({ top: row.offsetTop, height: row.offsetHeight }));
    this.y = event.clientY;
    this.start = this.y - body.getBoundingClientRect().top;
    this.to = from;

    const doc = body.ownerDocument;
    const listener = { capture: true, signal: this.off.signal };
    const own = (run: (e: PointerEvent) => void) => (e: PointerEvent) => {
      if (e.pointerId === event.pointerId) run(e);
    };
    const move = own((e) => this.move(e));
    const up = own(() => this.end(this.to));
    const cancel = own(() => this.end(null));
    // Touch captures the pressed element by itself; only the loss of the handle counts, or of a removed one.
    const lost = own((e) => {
      if (e.target === options.handle || e.target === doc) this.end(null);
    });
    doc.addEventListener('pointermove', move, listener);
    doc.addEventListener('pointerup', up, listener);
    doc.addEventListener('pointercancel', cancel, listener);
    doc.addEventListener('lostpointercapture', lost, listener);
    doc.addEventListener('scroll', () => this.follow(), listener);
    doc.addEventListener('keydown', (e) => this.key(e), listener);
  }

  /** Puts an end to it without a move. */
  cancel(): void {
    this.end(null);
  }

  /** Stops listening and reports nothing, when the list itself goes away. */
  destroy(): void {
    this.off.abort();
    this.scroll?.stop();
  }

  private move(e: PointerEvent): void {
    // The release happened outside the window.
    if (e.buttons === 0) return this.end(null);
    if (!this.moving) {
      if (Math.abs(e.clientY - this.y) < THRESHOLD) return;
      this.moving = true;
      try {
        this.options.handle.setPointerCapture(e.pointerId);
      } catch {
        // The pointer is already gone; the listeners on the document do without.
      }
      this.scroll = new EdgeScroll(this.options.body, e.clientY - this.y, () => this.follow());
      this.options.started();
    }
    this.y = e.clientY;
    this.scroll?.point(this.y);
    this.follow();
  }

  /** Escape belongs to the drag and must not close the sheet around the list. */
  private key(e: KeyboardEvent): void {
    if (!this.moving || e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    this.end(null);
  }

  private end(to: number | null): void {
    this.destroy();
    if (this.moving) this.options.ended(to);
  }

  private follow(): void {
    const { body, rows, from } = this.options;
    const own = this.boxes[from];
    const last = this.boxes.at(-1);
    if (!this.moving || !own || !last) return;
    const pulled = this.y - body.getBoundingClientRect().top - this.start;
    const room = last.top + last.height - own.height - own.top;
    const distance = Math.max(-own.top - RUBBER, Math.min(room + RUBBER, pulled));
    this.to = this.place(own.top + distance, own.top + distance + own.height);
    rows.forEach((row, i) => {
      let shift = 0;
      if (i === from) shift = distance;
      else if (i > from && i <= this.to) shift = -own.height;
      else if (i < from && i >= this.to) shift = own.height;
      row.style.setProperty('translate', shift ? `0 ${shift}px` : '');
    });
  }

  /** A row makes room as soon as the edge of the dragged one passes its middle. */
  private place(top: number, bottom: number): number {
    const from = this.options.from;
    const middle = (box: { top: number; height: number }) => box.top + box.height / 2;
    const above = this.boxes.findIndex((box, i) => i < from && top < middle(box));
    if (above >= 0) return above;
    return from + this.boxes.filter((box, i) => i > from && bottom > middle(box)).length;
  }
}
