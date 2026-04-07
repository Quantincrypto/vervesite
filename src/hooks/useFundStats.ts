import { useState, useEffect } from 'react';
import { CHART_DATA, SP500_DATA } from '../data';
import { computeCAGR, computeMaxDrawdown, computeSharpe, computeAlpha } from '../lib/fundMetrics';

export interface FundStats {
  verveCAGR: number;
  sp500CAGR: number;
  alpha: number;
  maxDrawdown: number;
  sp500MaxDrawdown: number;
  sharpe: number;
  sp500Sharpe: number;
}

export function useFundStats(): { stats: FundStats | null; loading: boolean; error: string | null } {
  const [stats, setStats] = useState<FundStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Use microtask to ensure loading state is observable in tests and UI
    Promise.resolve().then(() => {
      try {
        const verveCAGR = computeCAGR(CHART_DATA);
        const sp500CAGR = computeCAGR(SP500_DATA);
        setStats({
          verveCAGR,
          sp500CAGR,
          alpha: computeAlpha(verveCAGR, sp500CAGR),
          maxDrawdown: computeMaxDrawdown(CHART_DATA),
          sp500MaxDrawdown: computeMaxDrawdown(SP500_DATA),
          sharpe: computeSharpe(CHART_DATA),
          sp500Sharpe: computeSharpe(SP500_DATA),
        });
      } catch (e) {
        setError('Failed to compute fund metrics');
      } finally {
        setLoading(false);
      }
    });
  }, []);

  return { stats, loading, error };
}
