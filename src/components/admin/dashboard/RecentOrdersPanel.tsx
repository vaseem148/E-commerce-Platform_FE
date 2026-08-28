import { Link } from 'react-router-dom';
import { ArrowRight, Receipt } from 'lucide-react';
import { EmptyState, Skeleton, StatusPill } from '@/components/ui';
import { PAYMENT_METHOD_MAP } from '@/lib/constants';
import {
  formatDate,
  formatDateTime,
  formatNumber,
  formatPrice,
  formatRelative,
} from '@/lib/format';
import { Panel, Rise } from './ChartFrame';
import type { Order } from '@/types';

const MAX_ROWS = 6;

function RecentOrdersSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: MAX_ROWS }).map((_, index) => (
        <div key={index} className="flex items-center gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-6 w-24 shrink-0 rounded-full" />
          <Skeleton className="h-3.5 w-16 shrink-0" />
        </div>
      ))}
    </div>
  );
}

export interface RecentOrdersPanelProps {
  orders: Order[];
  loading: boolean;
}

/** The newest orders across the whole store, each linking into order details. */
export function RecentOrdersPanel({ orders, loading }: RecentOrdersPanelProps) {
  const rows = orders.slice(0, MAX_ROWS);

  return (
    <Rise index={4} className="h-full">
      <Panel
        title="Recent orders"
        description="Newest first, across the whole store"
        icon={<Receipt />}
        actions={
          <Link
            to="/admin/orders"
            className="group inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-brand transition-colors hover:text-brand-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            View all
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        }
      >
        {loading ? (
          <RecentOrdersSkeleton />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<Receipt />}
            title="No orders yet"
            description="New orders will show up here the moment they are placed."
            className="border-none bg-surface-2/40 py-10"
          />
        ) : (
          <>
            {/* Table from md up */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <caption className="sr-only">Most recent orders across the store</caption>
                <thead>
                  <tr className="border-b border-border text-left text-[0.6875rem] uppercase tracking-wide text-muted">
                    <th scope="col" className="py-2 pr-3 font-semibold">
                      Order
                    </th>
                    <th scope="col" className="px-3 py-2 font-semibold">
                      Customer
                    </th>
                    <th scope="col" className="px-3 py-2 font-semibold">
                      Placed
                    </th>
                    <th scope="col" className="px-3 py-2 font-semibold">
                      Status
                    </th>
                    <th scope="col" className="py-2 pl-3 text-right font-semibold">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-border/60 transition-colors last:border-0 hover:bg-surface-2/60"
                    >
                      <td className="py-3 pr-3 align-middle">
                        <Link
                          to={`/admin/orders/${order.order_number}`}
                          className="rounded font-semibold text-text transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                        >
                          {order.order_number}
                        </Link>
                        <span className="mt-0.5 block text-xs text-muted">
                          {formatNumber(order.items.length)} item
                          {order.items.length === 1 ? '' : 's'} ·{' '}
                          {PAYMENT_METHOD_MAP[order.payment_method].label}
                        </span>
                      </td>
                      <td className="max-w-[10rem] truncate px-3 py-3 align-middle text-muted">
                        {order.address.full_name}
                      </td>
                      <td className="px-3 py-3 align-middle text-muted">
                        <span title={formatDateTime(order.created_at)}>
                          {formatDate(order.created_at)}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted">
                          {formatRelative(order.created_at)}
                        </span>
                      </td>
                      <td className="px-3 py-3 align-middle">
                        <StatusPill status={order.status} />
                      </td>
                      <td className="py-3 pl-3 text-right align-middle font-semibold tabular-nums text-text">
                        {formatPrice(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Stacked cards under md */}
            <ul className="space-y-3 md:hidden">
              {rows.map((order) => (
                <li key={order.id}>
                  <Link
                    to={`/admin/orders/${order.order_number}`}
                    className="block rounded-xl border border-border bg-surface-2/40 p-3 transition-colors hover:border-brand/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate text-sm font-semibold text-text">
                        {order.order_number}
                      </span>
                      <StatusPill status={order.status} />
                    </div>
                    <div className="mt-2 flex items-end justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block truncate text-sm text-muted">
                          {order.address.full_name}
                        </span>
                        <span className="block text-xs text-muted">
                          {formatRelative(order.created_at)}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm font-semibold text-text">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Panel>
    </Rise>
  );
}

export default RecentOrdersPanel;
