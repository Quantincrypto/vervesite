/** Compound Annual Growth Rate as a percentage.
 *  Assumes data points are monthly (12 per year).
 */
export function computeCAGR(data: { value: number }[]): number {
  if (data.length < 2) return 0;
  const yearsElapsed = data.length / 12;
  const totalReturn = data[data.length - 1].value / data[0].value;
  if (totalReturn <= 0 || yearsElapsed <= 0) return 0;
  return parseFloat(((Math.pow(totalReturn, 1 / yearsElapsed) - 1) * 100).toFixed(1));
}

/** Maximum peak-to-trough decline as a negative percentage. */
export function computeMaxDrawdown(data: { value: number }[]): number {
  if (data.length < 2) return 0;
  let peak = data[0].value;
  let maxDrawdown = 0;
  for (const point of data) {
    if (point.value > peak) peak = point.value;
    const drawdown = ((point.value - peak) / peak) * 100;
    if (drawdown < maxDrawdown) maxDrawdown = drawdown;
  }
  return parseFloat(maxDrawdown.toFixed(1));
}

/** Annualised Sharpe ratio (risk-free rate = 0).
 *  Assumes monthly data points.
 */
export function computeSharpe(data: { value: number }[]): number {
  if (data.length < 3) return 0;
  const monthlyReturns: number[] = [];
  for (let i = 1; i < data.length; i++) {
    monthlyReturns.push((data[i].value - data[i - 1].value) / data[i - 1].value);
  }
  const mean = monthlyReturns.reduce((a, b) => a + b, 0) / monthlyReturns.length;
  const variance =
    monthlyReturns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (monthlyReturns.length - 1);
  const stdDev = Math.sqrt(variance);
  if (stdDev === 0) return 0;
  return parseFloat(((mean / stdDev) * Math.sqrt(12)).toFixed(2));
}

/** Alpha = verve CAGR minus S&P 500 CAGR, in percentage points. */
export function computeAlpha(verveCAGR: number, sp500CAGR: number): number {
  return parseFloat((verveCAGR - sp500CAGR).toFixed(1));
}
