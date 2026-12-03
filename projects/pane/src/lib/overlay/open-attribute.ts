import { booleanAttribute } from '@angular/core';

/** `open` of Sheet, Dialog and Menu: a boolean attribute that stays `undefined` (rendered in place) when it is not set. */
export function openAttribute(value: unknown): boolean | undefined {
  return value === undefined || value === null ? undefined : booleanAttribute(value);
}
