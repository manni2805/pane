let count = 0;

/** A page-wide unique id that connects label, control and hint when the consumer sets none. */
export function fieldId(prefix: string): string {
  return `${prefix}-${++count}`;
}
