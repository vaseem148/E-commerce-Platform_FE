import { Link } from 'react-router-dom';
import { ArrowRight, PackageCheck, TriangleAlert } from 'lucide-react';
import { Badge, EmptyState, Skeleton } from '@/components/ui';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { formatNumber } from '@/lib/format';
import { RESTOCK_THRESHOLD } from '@/lib/constants';
import type { Product } from '@/types';
import { Panel, Rise } from './ChartFrame';

const MAX_ROWS = 6;
const CRITICAL_STOCK = 3;

function LowStockSkeleton() {
  return (
    <ul className="space-y-3">
      {Array.from({ length: MAX_ROWS }).map((_, index) => (
        <li key={index} className="flex items-center gap-3">
          <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3.5 w-4/5" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-5 w-16 shrink-0 rounded-full" />
        </li>
      ))}
    </ul>
  );
}

export interface LowStockPanelProps {
  products: Product[];
  loading: boolean;
}

/** Products at or below the restock threshold, scarcest first. */
export function LowStockPanel({ products, loading }: LowStockPanelProps) {
  const rows = products.slice(0, MAX_ROWS);

  return (
    <Rise index={2} className="h-full">
      <Panel
        title="Low stock"
        description={`At or below ${formatNumber(RESTOCK_THRESHOLD)} units`}
        icon={<TriangleAlert />}
        actions={
          <Link
            to="/admin/products"
            className="group inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-brand transition-colors hover:text-brand-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            All products
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        }
      >
        {loading ? (
          <LowStockSkeleton />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<PackageCheck />}
            title="Everything is well stocked"
            description="No active product has dipped below the restock threshold."
            className="border-none bg-surface-2/40 py-10"
          />
        ) : (
          <ul className="space-y-1">
            {rows.map((product) => {
              const critical = product.stock <= CRITICAL_STOCK;

              return (
                <li
                  key={product.id}
                  className="flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-surface-2/60"
                >
                  <ImageWithFallback
                    src={product.images[0]}
                    alt={product.name}
                    wrapperClassName="h-11 w-11 shrink-0 rounded-xl border border-border"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-text">{product.name}</p>
                    <p className="truncate text-xs text-muted">
                      {product.brand} · {product.category.name}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant={critical ? 'danger' : 'warning'}>
                      {product.stock === 0
                        ? 'Out of stock'
                        : `${formatNumber(product.stock)} left`}
                    </Badge>

                    <Link
                      to={`/admin/products/${product.id}/edit`}
                      className="rounded-lg px-2 py-1 text-xs font-semibold text-brand transition-colors hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                    >
                      Edit
                      <span className="sr-only"> {product.name}</span>
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </Rise>
  );
}

export default LowStockPanel;
