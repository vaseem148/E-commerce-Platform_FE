import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './api';
import { MAX_RETRIES, shouldRetry } from './queryClient';

function httpError(status: number, data: unknown = {}): AxiosError {
  const config = { headers: new AxiosHeaders() };
  const response = { status, data, statusText: '', headers: {}, config } as AxiosResponse;
  return new AxiosError('Request failed', 'ERR', config, {}, response);
}

describe('getErrorMessage', () => {
  it('prefers the detail sent by the API', () => {
    expect(getErrorMessage(httpError(400, { detail: 'Only 2 left in stock' }))).toBe(
      'Only 2 left in stock',
    );
  });

  it('joins FastAPI validation errors', () => {
    const detail = [{ loc: ['body', 'email'], msg: 'Invalid email' }, { msg: 'Too short' }];
    expect(getErrorMessage(httpError(422, { detail }))).toBe('Invalid email Too short');
  });

  it('explains timeouts and unreachable servers', () => {
    expect(getErrorMessage(new AxiosError('timeout', 'ECONNABORTED'))).toMatch(/timed out/);
    expect(getErrorMessage(new AxiosError('Network Error', 'ERR_NETWORK'))).toMatch(
      /Cannot reach the server/,
    );
  });

  it('falls back by status code, then to the given default', () => {
    expect(getErrorMessage(httpError(503))).toMatch(/server ran into a problem/);
    expect(getErrorMessage(null, 'Nope')).toBe('Nope');
  });
});

describe('shouldRetry', () => {
  it('retries network failures and server errors up to the limit', () => {
    expect(shouldRetry(0, new AxiosError('Network Error', 'ERR_NETWORK'))).toBe(true);
    expect(shouldRetry(MAX_RETRIES - 1, httpError(500))).toBe(true);
    expect(shouldRetry(MAX_RETRIES, httpError(500))).toBe(false);
  });

  it('does not retry definitive client errors', () => {
    expect(shouldRetry(0, httpError(404))).toBe(false);
    expect(shouldRetry(0, httpError(401))).toBe(false);
  });

  it('retries request timeouts and rate limits', () => {
    expect(shouldRetry(0, httpError(408))).toBe(true);
    expect(shouldRetry(0, httpError(429))).toBe(true);
  });
});
