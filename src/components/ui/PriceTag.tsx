import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/format';

export interface PriceTagProps {
  price: number;
  compareAt?: number | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  /** Hide the "-20%" chip even when a compare-at price is present. */
  hideDiscount?: boolean;
}

const priceSizes: Record<NonNullable<PriceTagProps['size']>, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-2xl',
};

const compareSizes: Record<NonNullable<PriceTagProps['size']>, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

export function PriceTag({
  price,
  compareAt,
  size = 'md',
  className,
  hideDiscount = false,
}: PriceTagProps) {
  const hasDiscount = typeof compareAt === 'number' && compareAt > price;
  const percent = hasDiscount ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

  return (
    <div className={cn('flex flex-wrap items-baseline gap-x-2 gap-y-1', className)}>
      <span className={cn('font-display font-bold tracking-tight text-text', priceSizes[size])}>
        {formatPrice(price)}
      </span>

      {hasDiscount && (
        <>
          <span className={cn('text-muted line-through', compareSizes[size])}>
            {formatPrice(compareAt)}
          </span>
          {!hideDiscount && percent > 0 && (
            <span
              className={cn(
                'rounded-full bg-success/12 px-2 py-0.5 font-semibold text-success ring-1 ring-inset ring-success/25',
                size === 'lg' ? 'text-xs' : 'text-[0.6875rem]',
              )}
            >
              {percent}% off
            </span>
          )}
        </>
      )}
    </div>
  );
}

export default PriceTag;
