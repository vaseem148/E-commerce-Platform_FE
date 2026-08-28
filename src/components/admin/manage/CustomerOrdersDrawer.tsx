import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, Phone, ShoppingBag } from 'lucide-react';
import { Button, Drawer, EmptyState, Skeleton, StatusPill } from '@/components/ui';
import { ErrorState } from '@/components/common/ErrorState';
import { api } from '@/lib/api';
import { formatDate, formatNumber, formatPrice, formatRelative } from '@/lib/format';
import { Avatar } from './Avatar';
import type { AdminCustomer, Order } from '@/types';

export interface CustomerOrdersDrawerProps {
  open: boolean;
  customer: AdminCustomer | null;
  onClose: () => void;
}

function OrdersSkeleton() {
  return (
    <ul className="space-y-3" aria-busy="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <li key={index} className="rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <div className="mt-3 space-y-2">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Slide-over with a customer's profile summary and their most recent orders.
 * The orders request only fires while the drawer is actually open.
 */
export function CustomerOrdersDrawer({ open, customer, onClose }: CustomerOrdersDrawerProps) {
  const customerId = customer?.id;

  const ordersQuery = useQuery({
    queryKey: ['admin', 'customers', customerId, 'orders'],
    queryFn: async () => {
      const { data } = await api.get<Order[]>(`/admin/customers/${customerId}/orders`);
      return data;
    },
    enabled: open && typeof customerId === 'number',
    staleTime: 60 * 1000,
  });

  const orders = ordersQuery.data ?? [];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Customer detail"
      widthClassName="w-full max-w-lg"
    >
      {customer && (
        <div className="space-y-6 p-5">
          <section aria-labelledby="customer-identity" className="flex items-start gap-4">
            <Avatar name={customer.name} src={customer.avatar_url} size="lg" />
            <div className="min-w-0">
              <h3
                id="customer-identity"
                className="truncate font-display text-lg font-semibold text-text"
              >
                {customer.name}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <Mail aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <a
                  href={`mailto:${customer.email}`}
                  className="truncate underline-offset-2 hover:text-brand hover:underline"
                >
                  {customer.email}
                </a>
              </p>
              {customer.phone && (
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                  <Phone aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  {customer.phone}
                </p>
              )}
              <p className="mt-1.5 text-xs text-muted">
                Joined {formatDate(customer.created_at)}
              </p>
            </div>
          </section>

          <section aria-label="Lifetime metrics">
            <dl className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-border bg-surface-2/50 px-3 py-3 text-center">
                <dt className="text-[0.6875rem] font-medium uppercase tracking-wide text-muted">
                  Orders
                </dt>
                <dd className="mt-1 font-display text-lg font-bold text-text">
                  {formatNumber(customer.orders_count)}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-surface-2/50 px-3 py-3 text-center">
                <dt className="text-[0.6875rem] font-medium uppercase tracking-wide text-muted">
                  Spent
                </dt>
                <dd className="mt-1 font-display text-lg font-bold text-text">
                  {formatPrice(customer.total_spent)}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-surface-2/50 px-3 py-3 text-center">
                <dt className="text-[0.6875rem] font-medium uppercase tracking-wide text-muted">
                  Last order
                </dt>
                <dd className="mt-1 text-sm font-semibold text-text">
                  {customer.last_order_at ? formatRelative(customer.last_order_at) : 'Never'}
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="customer-orders">
            <h4
              id="customer-orders"
              className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-muted"
            >
              Recent orders
            </h4>

            {ordersQuery.isPending ? (
              <OrdersSkeleton />
            ) : ordersQuery.isError ? (
              <ErrorState
                compact
                title="Could not load orders"
                error={ordersQuery.error}
                onRetry={() => void ordersQuery.refetch()}
              />
            ) : orders.length === 0 ? (
              <EmptyState
                icon={<ShoppingBag />}
                title="No orders yet"
                description={`${customer.name} has not placed an order.`}
                className="py-10"
              />
            ) : (
              <ul className="space-y-3">
                {orders.map((order) => (
                  <li
                    key={order.id}
                    className="rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-brand/40"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        to={`/admin/orders/${order.order_number}`}
                        onClick={onClose}
                        className="font-mono text-sm font-semibold text-brand underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        {order.order_number}
                      </Link>
                      <StatusPill status={order.status} />
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-muted">
                      <span>{formatDate(order.created_at)}</span>
                      <span>
                        {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                      </span>
                      <span className="font-semibold text-text">{formatPrice(order.total)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <Button
            variant="outline"
            fullWidth
            onClick={onClose}
            rightIcon={<ArrowUpRight className="h-4 w-4" />}
          >
            Close
          </Button>
        </div>
      )}
    </Drawer>
  );
}

export default CustomerOrdersDrawer;
