import { TemplateRef } from '@angular/core';

/** The template in a value that may also be plain text or a function (item lists of the specification), else `null`. */
export function asTemplate<C>(value: unknown): TemplateRef<C> | null {
  return value instanceof TemplateRef ? (value as TemplateRef<C>) : null;
}
