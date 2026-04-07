import { renderHook, waitFor, act } from '@testing-library/react';
import { useFundStats } from './useFundStats';

test('returns loading true initially', () => {
  const { result } = renderHook(() => useFundStats());
  // Hook is rendered but effect hasn't run yet
  expect(result.current.loading).toBe(true);
  expect(result.current.stats).toBeNull();
});

test('returns stats after computation completes', async () => {
  const { result } = renderHook(() => useFundStats());
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.stats).not.toBeNull();
  expect(result.current.error).toBeNull();
});

test('stats contain all required fields', async () => {
  const { result } = renderHook(() => useFundStats());
  await waitFor(() => expect(result.current.loading).toBe(false));
  const { stats } = result.current;
  expect(typeof stats!.verveCAGR).toBe('number');
  expect(typeof stats!.sp500CAGR).toBe('number');
  expect(typeof stats!.alpha).toBe('number');
  expect(typeof stats!.maxDrawdown).toBe('number');
  expect(typeof stats!.sp500MaxDrawdown).toBe('number');
  expect(typeof stats!.sharpe).toBe('number');
  expect(typeof stats!.sp500Sharpe).toBe('number');
});

test('verve outperforms sp500 in CAGR given mock data', async () => {
  const { result } = renderHook(() => useFundStats());
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.stats!.verveCAGR).toBeGreaterThan(result.current.stats!.sp500CAGR);
});
