import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ErrorState } from '@/components/common/ErrorState';
import { formatNumber } from '@/lib/format';
import { buildQuery, cn } from '@/lib/utils';
import type { AdminStats } from '@/types';
import { LowStockPanel } from '@/components/admin/dashboard/LowStockPanel';
import { RangeToggle } from '@/components/admin/dashboard/RangeToggle';
import { RecentOrdersPanel } from '@/components/admin/dashboard/RecentOrdersPanel';
import { RevenueChart } from '@/components/admin/dashboard/RevenueChart';
import { StatTiles } from '@/components/admin/dashboard/StatTiles';
import { StatusChart } from '@/components/admin/dashboard/StatusChart';
import { TopProductsChart } from '@/components/admin/dashboard/TopProductsChart';

const RANGE_OPTIONS = [7, 30, 90] as const;
const DEFAULT_RANGE = 30;

/** GET /api/admin/stats?days= - every panel on this page reads from it. */
function useAdminStats(days: number) {
  return useQuery({
    queryKey: ['admin', 'stats', days],
    queryFn: async () => {
      const { data } = await api.get<AdminStats>(`/admin/stats?${buildQuery({ days })}`);
      return data;
    },
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

/**
 * Admin analytics. One query, one filter row above everything it scopes, and
 * every panel re-rendering against the same slice of time.
 */
export default function Dashboard() {
  useDocumentTitle('Admin dashboard');
  const [days, setDays] = useState<number>(DEFAULT_RANGE);

  const { data: stats, isPending, isError, error, isFetching, isPlaceholderData, refetch } =
    useAdminStats(days);

  const handleRetry = () => {
    void refetch();
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold tracking-tight text-text">Overview</h2>
          <p className="mt-1 text-sm text-muted">
            {stats ? (
              <>
                {formatNumber(stats.products)} active products{' · '}
                <Link
                  to="/admin/orders"
                  className="rounded font-medium text-brand transition-colors hover:text-brand-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  {formatNumber(stats.pending_orders)} orders awaiting action
                </Link>
              </>
            ) : (
              'Store performance at a glance'
            )}
          </p>
        </div>

        <RangeToggle
          value={days}
          options={RANGE_OPTIONS}
          onChange={setDays}
          busy={isFetching}
          className="self-start sm:self-auto"
        />
      </header>

      {isError && !stats ? (
        <ErrorState
          title="Could not load the dashboard"
          error={error}
          onRetry={handleRetry}
          retryLabel="Reload stats"
        />
      ) : (
        <div
          aria-busy={isFetching || undefined}
          className={cn(
            'space-y-6 transition-opacity duration-300',
            isPlaceholderData && 'opacity-60',
          )}
        >
          {isError && (
            <ErrorState
              compact
              title="Those numbers may be out of date"
              error={error}
              onRetry={handleRetry}
              retryLabel="Refresh"
            />
          )}

          <section aria-label="Key metrics">
            <StatTiles stats={stats} loading={isPending} days={days} />
          </section>

          <section aria-label="Revenue over time">
            <RevenueChart
              series={stats?.revenue_series ?? []}
              loading={isPending}
              days={days}
            />
          </section>

          <section
            aria-label="Order status and stock alerts"
            className="grid gap-6 lg:grid-cols-2"
          >
            <StatusChart breakdown={stats?.status_breakdown ?? []} loading={isPending} />
            <LowStockPanel products={stats?.low_stock ?? []} loading={isPending} />
          </section>

          <section aria-label="Best selling products">
            <TopProductsChart products={stats?.top_products ?? []} loading={isPending} />
          </section>

          <section aria-label="Recent orders">
            <RecentOrdersPanel orders={stats?.recent_orders ?? []} loading={isPending} />
          </section>
        </div>
      )}
    </div>
  );
}
