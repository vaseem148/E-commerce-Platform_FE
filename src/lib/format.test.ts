import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  formatDate,
  formatDelta,
  formatPrice,
  formatRating,
  formatRelative,
  maskTail,
  parseApiDate,
} from './format';

describe('formatPrice', () => {
  it('uses Indian digit grouping', () => {
    expect(formatPrice(1234567)).toBe('Rs. 12,34,567');
  });

  it('shows paise only when there are some', () => {
    expect(formatPrice(499)).toBe('Rs. 499');
    expect(formatPrice(499.5)).toBe('Rs. 499.50');
  });

  it('falls back to zero for missing or invalid amounts', () => {
    expect(formatPrice(null)).toBe('Rs. 0');
    expect(formatPrice(Number.NaN)).toBe('Rs. 0');
  });
});

describe('parseApiDate', () => {
  const utc = Date.UTC(2026, 7, 28, 9, 30, 0);

  it('reads a datetime without an offset as UTC', () => {
    expect(parseApiDate('2026-08-28T09:30:00')?.getTime()).toBe(utc);
    expect(parseApiDate('2026-08-28T09:30:00.000000')?.getTime()).toBe(utc);
  });

  it('respects an explicit offset', () => {
    expect(parseApiDate('2026-08-28T09:30:00Z')?.getTime()).toBe(utc);
    expect(parseApiDate('2026-08-28T15:00:00+05:30')?.getTime()).toBe(utc);
  });

  it('returns null for empty and unparseable input', () => {
    expect(parseApiDate(null)).toBeNull();
    expect(parseApiDate('')).toBeNull();
    expect(parseApiDate('not a date')).toBeNull();
    expect(formatDate('not a date')).toBe('--');
  });
});

describe('formatRelative', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-08-28T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('describes recent API timestamps without a timezone shift', () => {
    expect(formatRelative('2026-08-28T11:59:40')).toBe('just now');
    expect(formatRelative('2026-08-28T10:00:00')).toBe('2 hours ago');
    expect(formatRelative('2026-08-25T12:00:00')).toBe('3 days ago');
  });
});

describe('formatDelta', () => {
  it('signs gains and losses', () => {
    expect(formatDelta(12.44)).toBe('+12.4%');
    expect(formatDelta(-3.2)).toBe('-3.2%');
  });

  it('never signs a value that rounds to zero', () => {
    expect(formatDelta(0.04)).toBe('0.0%');
    expect(formatDelta(-0.04)).toBe('0.0%');
  });
});

describe('small helpers', () => {
  it('formats ratings to one decimal', () => {
    expect(formatRating(4)).toBe('4.0');
    expect(formatRating(undefined)).toBe('0.0');
  });

  it('masks all but the tail', () => {
    expect(maskTail('4111111111111234')).toBe('****1234');
    expect(maskTail('123')).toBe('123');
  });
});
