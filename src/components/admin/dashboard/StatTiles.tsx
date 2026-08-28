import type { ReactNode } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  IndianRupee,
  Minus,
  Receipt,
  ShoppingBag,
  UserPlus,
} from 'lucide-react';
import { Card, CardBody, Skeleton } from '@/components/ui';
import { formatDelta, formatNumber, formatPrice } from '@/lib/format';
import { cn, percentChange } from '@/lib/utils';
import type { AdminStats } from '@/types';
import { Rise } from './ChartFrame';

/* ------------------------------------------------------------------ */
/* Delta chip                                                          */
/* ------------------------------------------------------------------ */

interface DeltaChipProps {
  value: number | null;
  windowLabel: string;
}

/**
 * Direction is carried by an arrow as well as the colour, so the chip still
 * reads correctly without colour vision.
 */
function DeltaChip({ value, windowLabel }: DeltaChipProps) {
  if (value === null) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold text-muted ring-1 ring-inset ring-border">
        <Minus aria-hidden="true" className="h-3 w-3" />
        No comparison
      </span>
    );
  }

  const rounded = Number(value.toFixed(1));
  const direction = rounded > 0 ? 'up' : rounded < 0 ? 'down' : 'flat';
  const Icon = direction === 'up' ? ArrowUpRight : direction === 'down' ? ArrowDownRight : Minus;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset',
        direction === 'up' && 'bg-success/12 text-success ring-success/25',
        direction === 'down' && 'bg-danger/12 text-danger ring-danger/25',
        direction === 'flat' && 'bg-surface-2 text-muted ring-border',
      )}
    >
      <Icon aria-hidden="true" className="h-3 w-3" />
      <span>{formatDelta(rounded)}</span>
      <span className="sr-only">{`compared with the ${windowLabel}`}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Tile                                                                */
/* ------------------------------------------------------------------ */

interface TileProps {
  label: string;
  value: string;
  hint: string;
  icon: ReactNode;
  delta: number | null;
  windowLabel: string;
}

function Tile({ label, value, hint, icon, delta, windowLabel }: TileProps) {
  return (
    <Card className="h-full">
      <CardBody className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted">{label}</p>
            <p className="mt-0.5 truncate text-xs text-muted/80">{hint}</p>
          </div>
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand [&_svg]:h-[1.05rem] [&_svg]:w-[1.05rem]"
          >
            {icon}
          </span>
        </div>

        <p className="text-2xl font-bold leading-none tracking-tight text-text sm:text-3xl">
          {value}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1">
          <DeltaChip value={delta} windowLabel={windowLabel} />
          <span className="text-xs text-muted">vs {windowLabel}</span>
        </div>
      </CardBody>
    </Card>
  );
}

function TileSkeleton() {
  return (
    <Card className="h-full">
      <CardBody className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-9 w-9 rounded-xl" />
        </div>
        <Skeleton className="h-8 w-32" />
        <div className="mt-auto flex items-center gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-3 w-28" />
        </div>
      </CardBody>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Derived average-order-value delta                                   */
/* ------------------------------------------------------------------ */

/**
 * The API sends deltas for revenue and orders but not for their ratio, so the
 * previous window's average order value is reconstructed from those two before
 * the change is measured. Returns null whenever the reconstruction would be
 * meaningless (no orders or no revenue in the previous window).
 */
function averageOrderValueDelta(stats: AdminStats): number | null {
  const revenueFactor = 1 + stats.revenue_delta_pct / 100;
  const ordersFactor = 1 + stats.orders_delta_pct / 100;
  if (revenueFactor <= 0 || ordersFactor <= 0) return null;

  const previousRevenue = stats.revenue / revenueFactor;
  const previousOrders = stats.orders / ordersFactor;
  if (!(previousRevenue > 0) || !(previousOrders > 0)) return null;

  const previousAov = previousRevenue / previousOrders;
  if (!Number.isFinite(previousAov) || previousAov <= 0) return null;

  return percentChange(stats.avg_order_value, previousAov);
}

/* ------------------------------------------------------------------ */
/* Tiles                                                               */
/* ------------------------------------------------------------------ */

export interface StatTilesProps {
  stats: AdminStats | undefined;
  loading: boolean;
  days: number;
}

/** The four headline numbers for the selected window. */
export function StatTiles({ stats, loading, days }: StatTilesProps) {
  const windowLabel = `previous ${days} days`;
  const gridClass = 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4';

  if (loading || !stats) {
    return (
      <div className={gridClass}>
        {Array.from({ length: 4 }).map((_, index) => (
          <TileSkeleton key={index} />
        ))}
      </div>
    );
  }

  const tiles: TileProps[] = [
    {
      label: 'Revenue',
      hint: `Last ${days} days`,
      value: formatPrice(stats.revenue),
      icon: <IndianRupee />,
      delta: stats.revenue_delta_pct,
      windowLabel,
    },
    {
      label: 'Orders',
      hint: `${formatNumber(stats.pending_orders)} awaiting action`,
      value: formatNumber(stats.orders),
      icon: <ShoppingBag />,
      delta: stats.orders_delta_pct,
      windowLabel,
    },
    {
      label: 'New customers',
      hint: 'First-time sign-ups',
      value: formatNumber(stats.customers),
      icon: <UserPlus />,
      delta: stats.customers_delta_pct,
      windowLabel,
    },
    {
      label: 'Avg order value',
      hint: `Across ${formatNumber(stats.orders)} orders`,
      value: formatPrice(stats.avg_order_value),
      icon: <Receipt />,
      delta: averageOrderValueDelta(stats),
      windowLabel,
    },
  ];

  return (
    <div className={gridClass}>
      {tiles.map((tile, index) => (
        <Rise key={tile.label} index={index} className="h-full">
          <Tile {...tile} />
        </Rise>
      ))}
    </div>
  );
}

export default StatTiles;
