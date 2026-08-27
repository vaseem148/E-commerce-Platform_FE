import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCompact, formatRating } from '@/lib/format';

export interface RatingProps {
  value: number;
  count?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  interactive?: boolean;
  onChange?: (value: number) => void;
  className?: string;
}

const starSizes: Record<NonNullable<RatingProps['size']>, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-6 w-6',
};

const textSizes: Record<NonNullable<RatingProps['size']>, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

export function Rating({
  value,
  count,
  size = 'md',
  showValue = false,
  interactive = false,
  onChange,
  className,
}: RatingProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? value;

  if (interactive) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <div
          role="radiogroup"
          aria-label="Rating"
          className="flex items-center gap-1"
          onMouseLeave={() => setHovered(null)}
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} star${star === 1 ? '' : 's'}`}
              onMouseEnter={() => setHovered(star)}
              onFocus={() => setHovered(star)}
              onBlur={() => setHovered(null)}
              onClick={() => onChange?.(star)}
              className="rounded transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              <Star
                className={cn(
                  starSizes[size],
                  star <= active ? 'fill-accent text-accent' : 'fill-transparent text-border',
                )}
              />
            </button>
          ))}
        </div>
        {showValue && (
          <span className={cn('font-medium text-text', textSizes[size])}>
            {formatRating(active)}
          </span>
        )}
      </div>
    );
  }

  const rounded = Math.round(value * 2) / 2;

  return (
    <div
      className={cn('flex items-center gap-1.5', className)}
      role="img"
      aria-label={`Rated ${formatRating(value)} out of 5${
        count !== undefined ? ` from ${count} reviews` : ''
      }`}
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rounded >= star;
          const half = !filled && rounded >= star - 0.5;
          return (
            <span key={star} className="relative inline-flex">
              <Star className={cn(starSizes[size], 'fill-transparent text-border')} />
              {(filled || half) && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: filled ? '100%' : '50%' }}
                >
                  <Star className={cn(starSizes[size], 'fill-accent text-accent')} />
                </span>
              )}
            </span>
          );
        })}
      </div>

      {showValue && (
        <span className={cn('font-semibold text-text', textSizes[size])}>
          {formatRating(value)}
        </span>
      )}

      {count !== undefined && (
        <span className={cn('text-muted', textSizes[size])}>({formatCompact(count)})</span>
      )}
    </div>
  );
}

export default Rating;
