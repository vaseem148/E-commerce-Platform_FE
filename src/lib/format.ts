/** Currency, date and number formatting for the Nexa storefront (INR / en-IN). */

const inr = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const inrPrecise = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * "Rs. 1,299" with Indian digit grouping. Fractional amounts keep two decimals
 * so tax lines (5% GST) never look rounded away.
 */
export function formatPrice(value: number | null | undefined): string {
  const amount = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  const hasPaise = Math.round(amount * 100) % 100 !== 0;
  return `Rs. ${(hasPaise ? inrPrecise : inr).format(amount)}`;
}

/** Plain grouped number, no currency prefix. */
export function formatNumber(value: number | null | undefined): string {
  const amount = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN').format(amount);
}

/** 12.4K / 3.1M style compact numbers for stat tiles. */
export function formatCompact(value: number | null | undefined): string {
  const amount = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount);
}

/** Compact currency for chart axes: "Rs. 1.2L". */
export function formatCompactPrice(value: number | null | undefined): string {
  return `Rs. ${formatCompact(value)}`;
}

/** An ISO datetime with no trailing "Z" or "+05:30" style offset. */
const NAIVE_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;

/**
 * Parse a date coming from the API. The backend stores UTC and serialises it
 * without an offset, which `new Date()` would read as local time - 5h30m off
 * for shoppers in India. Returns null for empty or unparseable input.
 */
export function parseApiDate(input: string | number | Date | null | undefined): Date | null {
  if (input === null || input === undefined || input === '') return null;
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : input;

  const value = typeof input === 'string' && NAIVE_DATETIME.test(input) ? `${input}Z` : input;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "12 Aug 2025" */
export function formatDate(input: string | number | Date | null | undefined): string {
  const date = parseApiDate(input);
  if (!date) return '--';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/** "12 Aug 2025, 4:30 pm" */
export function formatDateTime(input: string | number | Date | null | undefined): string {
  const date = parseApiDate(input);
  if (!date) return '--';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/** Short axis label: "12 Aug" */
export function formatDayMonth(input: string | number | Date | null | undefined): string {
  const date = parseApiDate(input);
  if (!date) return '--';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(date);
}

const RELATIVE_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 1000 * 60 * 60 * 24 * 365],
  ['month', 1000 * 60 * 60 * 24 * 30],
  ['week', 1000 * 60 * 60 * 24 * 7],
  ['day', 1000 * 60 * 60 * 24],
  ['hour', 1000 * 60 * 60],
  ['minute', 1000 * 60],
];

/** "3 days ago" / "in 2 hours" */
export function formatRelative(input: string | number | Date | null | undefined): string {
  const date = parseApiDate(input);
  if (!date) return '--';
  const diff = date.getTime() - Date.now();
  const abs = Math.abs(diff);
  if (abs < 45 * 1000) return 'just now';

  const rtf = new Intl.RelativeTimeFormat('en-IN', { numeric: 'auto' });
  for (const [unit, ms] of RELATIVE_UNITS) {
    if (abs >= ms) return rtf.format(Math.round(diff / ms), unit);
  }
  return rtf.format(Math.round(diff / 1000), 'second');
}

/** Signed percentage for delta chips: "+12.4%" */
export function formatDelta(value: number | null | undefined): string {
  const amount = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  // Round first so the sign describes what is shown: never "-0.0%" or "+0.0%".
  const rounded = Math.round(amount * 10) / 10;
  const sign = rounded > 0 ? '+' : '';
  return `${sign}${(rounded || 0).toFixed(1)}%`;
}

/** "4.3" - one decimal, used next to star ratings. */
export function formatRating(value: number | null | undefined): string {
  const amount = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return amount.toFixed(1);
}

/** Mask everything but the last 4 characters (order refs, cards). */
export function maskTail(value: string, visible = 4): string {
  if (value.length <= visible) return value;
  return `${'*'.repeat(Math.min(4, value.length - visible))}${value.slice(-visible)}`;
}
