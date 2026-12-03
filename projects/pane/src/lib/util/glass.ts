/** Glass material of the specification; `regular` is the default of bars and surfaces. */
export type PnMaterial = 'thin' | 'regular' | 'thick';

/** The glass classes of components.css for a material. */
export function glassClass(material?: PnMaterial): string {
  return material && material !== 'regular' ? `pn-glass pn-glass-${material}` : 'pn-glass';
}
