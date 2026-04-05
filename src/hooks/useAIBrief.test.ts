// src/hooks/useAIBrief.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { vi, beforeEach, test, expect } from 'vitest';
import { useAIBrief } from './useAIBrief';

const { mockFetch } = vi.hoisted(() => ({ mockFetch: vi.fn() }));
vi.mock('../lib/gemini', () => ({ fetchMarketBrief: mockFetch }));

const TODAY = new Date().toISOString().split('T')[0];
const MOCK_DATA = {
  stories: [{ emoji: '📈', headline: 'Test', detail: 'Detail' }],
  sectors: [{ name: 'Tech', change: 2.0 }],
};

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

test('fetches brief when no cache exists', async () => {
  mockFetch.mockResolvedValueOnce(MOCK_DATA);
  const { result } = renderHook(() => useAIBrief());

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.data).toEqual(MOCK_DATA);
  expect(mockFetch).toHaveBeenCalledOnce();
});

test('uses cached data when same-day cache exists', async () => {
  localStorage.setItem('verve_ai_brief_cache', JSON.stringify({ date: TODAY, data: MOCK_DATA }));
  const { result } = renderHook(() => useAIBrief());

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.data).toEqual(MOCK_DATA);
  expect(mockFetch).not.toHaveBeenCalled();
});

test('sets error state when fetch fails', async () => {
  mockFetch.mockRejectedValueOnce(new Error('API down'));
  const { result } = renderHook(() => useAIBrief());

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.error).toBe('API down');
  expect(result.current.data).toBeNull();
});
