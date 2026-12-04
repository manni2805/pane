import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, afterRenderEffect, computed, inject, type Signal } from '@angular/core';

export interface RootSetting<T extends string> {
  /** Attribute on `<html>` that the styles react to. */
  attribute: string;
  /** All values. The first one is the plain look and has no attribute. */
  values: readonly [T, ...T[]];
  /** Value of the app or the last choice of the user. Without it the start value counts. */
  value: Signal<T | undefined>;
  /** Start value when neither the attribute nor the storage has one. */
  start: Signal<T | undefined>;
  /** Key in the localStorage; without it nothing is stored. */
  key: Signal<string | undefined>;
  /** `false` leaves the attribute and the storage to the app. */
  apply: Signal<boolean>;
}

/**
 * Internal: a user setting that lives as an attribute on `<html>` and, with a key, in the localStorage. Returns the
 * value in effect. Call it in an injection context. Port of `paletteRead`/`paletteApply` and `accentRead`/`accentApply`
 * in components/bundle.js.
 */
export function rootSetting<T extends string>(setting: RootSetting<T>): Signal<T> {
  const { attribute, values, value, start, key, apply } = setting;
  const plain = values[0];
  const doc = inject(DOCUMENT);
  const root = doc.documentElement;
  const browser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Blocked storage (also the access to `localStorage` itself can throw): the value applies to this session only. */
  const withStorage = <R>(use: (storage: Storage, key: string) => R): R | undefined => {
    const k = key();
    const view = doc.defaultView;
    if (!browser || !k || !view) return undefined;
    try {
      return use(view.localStorage, k);
    } catch {
      return undefined;
    }
  };
  const known = (v: string | null | undefined): T | undefined => values.find((o) => o === v);

  const initial = computed(
    () =>
      known(root.getAttribute(attribute)) ??
      known(withStorage((storage, k) => storage.getItem(k))) ??
      known(start()) ??
      plain,
  );
  const current = computed(() => {
    const v = value();
    return v === undefined || v === null ? initial() : (known(v) ?? plain);
  });

  afterRenderEffect({
    write: () => {
      const v = current();
      if (!browser || !apply()) return;
      if (v === plain) root.removeAttribute(attribute);
      else root.setAttribute(attribute, v);
      // The plain look needs an entry only when the app starts with another one, or the choice would be lost.
      const entry = v !== plain || (known(start()) ?? plain) !== plain;
      withStorage((storage, k) => (entry ? storage.setItem(k, v) : storage.removeItem(k)));
    },
  });
  return current;
}
