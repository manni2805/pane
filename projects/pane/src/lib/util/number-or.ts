import { numberAttribute } from '@angular/core';

/**
 * Input transform for a number with a fallback that also covers `undefined`, `null`, `0` and text that is
 * not a number, as `p.max || 1` does in the reference implementation.
 */
export const numberOr =
  <T>(fallback: T) =>
  (value: unknown): number | T =>
    numberAttribute(value, 0) || fallback;
