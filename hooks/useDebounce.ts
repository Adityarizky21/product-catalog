'use client';

import { useState, useEffect, useRef } from 'react';

/**
 * Debounce hook — delays updating the returned value until `delay` ms
 * have passed since the last change. Used for search to avoid firing
 * an API request on every keystroke (reduces TTI pressure on slow networks).
 */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Debounced callback — memoises a function that only fires after `delay` ms.
 */
export function useDebouncedCallback<T extends (...args: unknown[]) => void>(
  fn: T,
  delay = 400
): (...args: Parameters<T>) => void {
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  return (...args: Parameters<T>) => {
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = setTimeout(() => fn(...args), delay);
  };
}