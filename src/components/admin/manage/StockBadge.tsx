import { Badge } from '@/components/ui';
import { LOW_STOCK_THRESHOLD } from '@/lib/constants';
import { formatNumber } from '@/lib/format';

export interface StockBadgeProps {
  stock: number;
  className?: string;
}

/**
 * Inventory level as a badge. The wording carries the meaning, so the colour
 * is reinforcement rather than the only signal.
 */
export function StockBadge({ stock, className }: StockBadgeProps) {
  if (stock <= 0) {
    return (
      <Badge variant="danger" className={className}>
        Out of stock
      </Badge>
    );
  }

  if (stock <= LOW_STOCK_THRESHOLD) {
    return (
      <Badge variant="warning" className={className}>
        Low - {formatNumber(stock)} left
      </Badge>
    );
  }

  return (
    <Badge variant="default" className={className}>
      {formatNumber(stock)} in stock
    </Badge>
  );
}

export interface ActiveBadgeProps {
  active: boolean;
  className?: string;
  activeLabel?: string;
  inactiveLabel?: string;
}

/** Published / hidden state for products and coupons. */
export function ActiveBadge({
  active,
  className,
  activeLabel = 'Active',
  inactiveLabel = 'Inactive',
}: ActiveBadgeProps) {
  return (
    <Badge variant={active ? 'success' : 'default'} className={className}>
      {active ? activeLabel : inactiveLabel}
    </Badge>
  );
}

export default StockBadge;
