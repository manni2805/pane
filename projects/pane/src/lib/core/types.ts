/** Glass material of the specification; `regular` is the default of bars and surfaces. */
export type PnMaterial = 'thin' | 'regular' | 'thick';

export type PnChartFormat = (value: number) => string;

/** What the chart sits on: the gaps between fills and the ring around dots wear this colour. */
export type PnChartSurface = 'surface' | 'bg';
