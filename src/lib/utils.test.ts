import { describe, expect, it } from 'vitest';
import { buildQuery, clamp, cn, initials, percentChange, slugify, truncate } from './utils';

describe('slugify', () => {
  it('hyphenates words and punctuation', () => {
    expect(slugify('Aurora Pro / Wireless_Headphones')).toBe('aurora-pro-wireless-headphones');
  });

  it('folds accents and trims edge hyphens', () => {
    expect(slugify('  --Café Crème!  ')).toBe('cafe-creme');
  });

  it('returns an empty string when nothing is usable', () => {
    expect(slugify('!!!')).toBe('');
  });
});

describe('buildQuery', () => {
  it('skips empty values but keeps false and zero', () => {
    expect(buildQuery({ a: '', b: null, c: undefined, d: 0, e: false })).toBe('d=0&e=false');
  });

  it('repeats array parameters', () => {
    expect(buildQuery({ brand: ['Aurora', 'Volt'], page: 2 })).toBe(
      'brand=Aurora&brand=Volt&page=2',
    );
  });
});

describe('percentChange', () => {
  it('guards against a zero baseline', () => {
    expect(percentChange(0, 0)).toBe(0);
    expect(percentChange(5, 0)).toBe(100);
    expect(percentChange(150, 100)).toBe(50);
  });
});

describe('text and number helpers', () => {
  it('builds initials', () => {
    expect(initials('Priya Sharma')).toBe('PS');
    expect(initials('Nexa')).toBe('NE');
    expect(initials('   ')).toBe('?');
  });

  it('truncates on a word boundary', () => {
    expect(truncate('short', 10)).toBe('short');
    expect(truncate('wireless headphones case', 20)).toBe('wireless headphones...');
  });

  it('clamps into range', () => {
    expect(clamp(12, 1, 10)).toBe(10);
    expect(clamp(-1, 1, 10)).toBe(1);
  });

  it('lets the last conflicting Tailwind class win', () => {
    expect(cn('px-2 text-sm', false, 'px-4')).toBe('text-sm px-4');
  });
});
