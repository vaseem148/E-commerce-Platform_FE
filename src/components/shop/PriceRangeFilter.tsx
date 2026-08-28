import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface PriceRangeFilterProps {
  /** Lower bound of the catalog, from facets.price_min. */
  min: number;
  /** Upper bound of the catalog, from facets.price_max. */
  max: number;
  /** Current selection. `null` means "not narrowed on that end". */
  value: [number | null, number | null];
  onChange: (min: number | null, max: number | null) => void;
  disabled?: boolean;
  className?: string;
}

type Range = [number, number];

/**
 * Dual-thumb price slider. Two native range inputs are stacked so both thumbs
 * stay keyboard operable; only the thumbs receive pointer events, which lets
 * the lower input sit above the upper one without swallowing its drags.
 */
export function PriceRangeFilter({
  min,
  max,
  value,
  onChange,
  disabled = false,
  className,
}: PriceRangeFilterProps) {
  const lowerBound = Math.floor(min);
  const upperBound = Math.max(Math.ceil(max), lowerBound + 1);
  const span = upperBound - lowerBound;
  const step = Math.max(1, Math.round(span / 100));

  const clampToBounds = (input: number): number =>
    Math.min(Math.max(input, lowerBound), upperBound);

  const [range, setRange] = useState<Range>(() => [
    clampToBounds(value[0] ?? lowerBound),
    clampToBounds(value[1] ?? upperBound),
  ]);

  /* Keep the newest props reachable from the debounced effect without
     re-running it (which would fight the slider). */
  const latest = useRef({ value, onChange, lowerBound, upperBound });
  latest.current = { value, onChange, lowerBound, upperBound };

  /* Re-seed whenever the URL or the facet bounds change underneath us. */
  useEffect(() => {
    setRange([
      Math.min(Math.max(value[0] ?? lowerBound, lowerBound), upperBound),
      Math.min(Math.max(value[1] ?? upperBound, lowerBound), upperBound),
    ]);
  }, [value[0], value[1], lowerBound, upperBound]);

  const debounced = useDebounce(range, 300);

  useEffect(() => {
    const { value: current, onChange: emit, lowerBound: lo, upperBound: hi } = latest.current;
    const nextMin = debounced[0] <= lo ? null : debounced[0];
    const nextMax = debounced[1] >= hi ? null : debounced[1];
    if (nextMin === (current[0] ?? null) && nextMax === (current[1] ?? null)) return;
    emit(nextMin, nextMax);
  }, [debounced]);

  const [low, high] = range;

  const handleLow = (event: ChangeEvent<HTMLInputElement>) => {
    const next = Math.min(Number(event.target.value), high);
    setRange([next, high]);
  };

  const handleHigh = (event: ChangeEvent<HTMLInputElement>) => {
    const next = Math.max(Number(event.target.value), low);
    setRange([low, next]);
  };

  const percent = (input: number) => ((input - lowerBound) / span) * 100;

  /* When the lower thumb is parked at the far right it must sit on top,
     otherwise it is unreachable behind the upper thumb. */
  const lowOnTop = low >= upperBound - step * 2;

  const thumb = cn(
    'pointer-events-none absolute inset-x-0 top-1/2 h-5 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent',
    'focus-visible:outline-none',
    '[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:bg-transparent',
    '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4',
    '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full',
    '[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-surface',
    '[&::-webkit-slider-thumb]:bg-brand [&::-webkit-slider-thumb]:shadow-soft',
    '[&::-webkit-slider-thumb]:transition-transform hover:[&::-webkit-slider-thumb]:scale-110',
    '[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:bg-transparent',
    '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4',
    '[&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full',
    '[&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-surface',
    '[&::-moz-range-thumb]:bg-brand [&::-moz-range-thumb]:shadow-soft',
    'focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-brand',
    'focus-visible:[&::-moz-range-thumb]:ring-2 focus-visible:[&::-moz-range-thumb]:ring-brand',
    disabled && 'cursor-not-allowed opacity-60',
  );

  return (
    <div className={cn('w-full', className)}>
      <div className="relative h-6 w-full">
        {/* rail */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-surface-2 ring-1 ring-inset ring-border"
        />
        {/* selected span */}
        <span
          aria-hidden="true"
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-gradient"
          style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }}
        />

        <input
          type="range"
          min={lowerBound}
          max={upperBound}
          step={step}
          value={low}
          disabled={disabled}
          onChange={handleLow}
          aria-label="Minimum price"
          aria-valuetext={formatPrice(low)}
          className={cn(thumb, lowOnTop ? 'z-30' : 'z-10')}
        />
        <input
          type="range"
          min={lowerBound}
          max={upperBound}
          step={step}
          value={high}
          disabled={disabled}
          onChange={handleHigh}
          aria-label="Maximum price"
          aria-valuetext={formatPrice(high)}
          className={cn(thumb, 'z-20')}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-xs font-semibold text-text">
          {formatPrice(low)}
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        <span className="rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-xs font-semibold text-text">
          {formatPrice(high)}
        </span>
      </div>
    </div>
  );
}

export default PriceRangeFilter;
