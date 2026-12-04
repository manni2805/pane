import { chartLinePath, chartNumber, chartRound } from './chart-marks';

describe('chart marks', () => {
  it('counts everything that is not a finite number as missing', () => {
    expect([0, -2.5, NaN, Infinity, null, undefined, '3'].map(chartNumber)).toEqual([
      0,
      -2.5,
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it('rounds coordinates to one decimal', () => {
    expect(chartRound(12.345)).toBe(12.3);
    expect(chartRound(-0.26)).toBe(-0.3);
  });

  it('draws one line through all points', () => {
    expect(chartLinePath([0, 10, 20], [5, 2.04, 0])).toBe('M0 5L10 2L20 0');
  });

  it('interrupts the line at a missing value', () => {
    expect(chartLinePath([0, 10, 20, 30, 40], [1, 2, null, 3, 4])).toBe('M0 1L10 2M30 3L40 4');
  });
});
