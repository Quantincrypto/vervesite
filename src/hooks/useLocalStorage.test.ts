// src/hooks/useLocalStorage.test.ts
import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

beforeEach(() => localStorage.clear());

test('returns initial value when key not in storage', () => {
  const { result } = renderHook(() => useLocalStorage('test_key', 'default'));
  expect(result.current[0]).toBe('default');
});

test('persists value to localStorage', () => {
  const { result } = renderHook(() => useLocalStorage('test_key', 'default'));
  act(() => result.current[1]('new_value'));
  expect(localStorage.getItem('test_key')).toBe(JSON.stringify('new_value'));
});

test('reads existing value from localStorage on mount', () => {
  localStorage.setItem('test_key', JSON.stringify('stored'));
  const { result } = renderHook(() => useLocalStorage('test_key', 'default'));
  expect(result.current[0]).toBe('stored');
});

test('setter accepts updater function', () => {
  const { result } = renderHook(() => useLocalStorage<number>('test_key', 0));
  act(() => result.current[1]((prev) => prev + 1));
  expect(result.current[0]).toBe(1);
});
