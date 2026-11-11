import { QueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

/** Extra attempts after the first failure. */
export const MAX_RETRIES = 2;

/** 4xx codes that can succeed on a second attempt. */
const RETRYABLE_CLIENT_ERRORS = [408, 429];

/**
 * Retry network failures and server errors, never a definitive answer. A 404
 * will still be a 404 a second later, and retrying only delays the empty state.
 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES) return false;

  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status !== undefined && status >= 400 && status < 500) {
    return RETRYABLE_CLIENT_ERRORS.includes(status);
  }
  return true;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
