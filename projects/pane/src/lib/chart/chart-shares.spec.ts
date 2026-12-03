import { chartShares } from './chart-shares';

describe('chartShares', () => {
  it('always adds up to 100: the largest remainders round up', () => {
    expect(chartShares([1, 1, 1])).toEqual([34, 33, 33]);
    expect(chartShares([12.6, 12.6, 74.8])).toEqual([13, 12, 75]);
    expect(chartShares([2, 3, 5])).toEqual([20, 30, 50]);
  });

  it('is zero for every part when there is no total', () => {
    expect(chartShares([0, 0])).toEqual([0, 0]);
    expect(chartShares([])).toEqual([]);
  });
});
