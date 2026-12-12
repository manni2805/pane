import type { PnMaterial } from '@manni2805/pane/core';

/** The glass classes of components.css for a material. */
export function glassClass(material?: PnMaterial): string {
  return material && material !== 'regular' ? `pn-glass pn-glass-${material}` : 'pn-glass';
}
