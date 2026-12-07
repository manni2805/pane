/** Text of a counter: “9+” from ten, `null` when there is nothing to count. */
export function countText(count: number | string | null | undefined): string | null {
  if (count === undefined || count === null || count === 0 || count === '') return null;
  return typeof count === 'number' && count > 9 ? '9+' : String(count);
}
