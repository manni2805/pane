import { chartFit, chartThin, chartTicks, chartWhole } from './chart-axis';

describe('chart axis', () => {
  it('knows whole numbers; missing values do not count', () => {
    expect(chartWhole([1, null, -3])).toBe(true);
    expect(chartWhole([1, 2.5])).toBe(false);
  });

  it.each([
    [0, 30, true, [0, 10, 20, 30]],
    [0, 100, true, [0, 50, 100]],
    [0, 1000, true, [0, 500, 1000]],
    [0, 4200, true, [0, 2500, 5000]],
    [0, 0.3, false, [0, 0.1, 0.2, 0.3]],
    [-40, 60, true, [-50, 0, 50, 100]],
    [-8, 0, true, [-10, -5, 0]],
  ])('gives clean ticks from %d to %d', (low, high, whole, ticks) => {
    expect(chartTicks(low, high, whole)).toEqual(ticks);
  });

  it('always contains zero, also when all values are far above it', () => {
    expect(chartTicks(90, 100, true)[0]).toBe(0);
  });

  it('never shows fractions for whole numbers, and has an axis without any value', () => {
    expect(chartTicks(0, 1, true)).toEqual([0, 1]);
    expect(chartTicks(0, 0, true)).toEqual([0, 1]);
  });

  it('cuts a label until it fits', () => {
    const width = (t: string) => t.length * 10;
    expect(chartFit('March', 50, width)).toBe('March');
    expect(chartFit('New York', 50, width)).toBe('New…');
    expect(chartFit('March', 5, width)).toBe('M…');
  });

  it('keeps every label that fits, inside the edges', () => {
    expect(chartThin([0, 50, 100], [20, 20, 20], 0, 100, false)).toEqual([
      { index: 0, x: 10 },
      { index: 1, x: 50 },
      { index: 2, x: 90 },
    ]);
  });

  it('shows every n-th label when they would touch', () => {
    const xs = [10, 30, 50, 70, 90, 110];
    const widths = xs.map(() => 30);
    const shown = (keepLast: boolean) =>
      chartThin(xs, widths, -20, 200, keepLast).map((l) => l.index);
    expect(shown(false)).toEqual([0, 2, 4]);
    expect(shown(true)).toEqual([0, 2, 5]);
  });

  it('keeps at least one label and has none without categories', () => {
    expect(chartThin([5, 6], [100, 100], 0, 100, false)).toHaveLength(1);
    expect(chartThin([], [], 0, 100, true)).toEqual([]);
  });
});
