import { computeCAGR, computeMaxDrawdown, computeSharpe, computeAlpha } from './fundMetrics';

const flat = [{ value: 100 }, { value: 100 }, { value: 100 }];
const growing = [
  { value: 100 }, { value: 110 }, { value: 105 }, { value: 120 },
  { value: 115 }, { value: 130 }, { value: 125 }, { value: 140 },
  { value: 135 }, { value: 150 }, { value: 145 }, { value: 160 },
];

describe('computeCAGR', () => {
  test('returns 0 for flat data', () => {
    expect(computeCAGR(flat)).toBe(0);
  });
  test('returns positive value for growing data', () => {
    expect(computeCAGR(growing)).toBeGreaterThan(0);
  });
  test('returns 60 for 100→160 over 12 monthly points (1 year)', () => {
    expect(computeCAGR(growing)).toBeCloseTo(60, 0);
  });
  test('returns 0 for empty or single-point data', () => {
    expect(computeCAGR([])).toBe(0);
    expect(computeCAGR([{ value: 100 }])).toBe(0);
  });
});

describe('computeMaxDrawdown', () => {
  test('returns 0 for strictly increasing data', () => {
    const up = [{ value: 100 }, { value: 110 }, { value: 120 }];
    expect(computeMaxDrawdown(up)).toBe(0);
  });
  test('returns negative value when drawdown exists', () => {
    expect(computeMaxDrawdown(growing)).toBeLessThan(0);
  });
  test('computes correct drawdown for simple case', () => {
    const data = [{ value: 100 }, { value: 80 }, { value: 90 }];
    expect(computeMaxDrawdown(data)).toBeCloseTo(-20, 1);
  });
});

describe('computeSharpe', () => {
  test('returns 0 for flat data (no volatility)', () => {
    expect(computeSharpe(flat)).toBe(0);
  });
  test('returns a number for growing data', () => {
    expect(typeof computeSharpe(growing)).toBe('number');
  });
  test('returns 0 for fewer than 3 data points', () => {
    expect(computeSharpe([{ value: 100 }, { value: 110 }])).toBe(0);
  });
});

describe('computeAlpha', () => {
  test('returns difference between verve and sp500 CAGR', () => {
    expect(computeAlpha(38, 10)).toBeCloseTo(28, 1);
  });
  test('returns negative alpha when underperforming', () => {
    expect(computeAlpha(5, 10)).toBeLessThan(0);
  });
});
