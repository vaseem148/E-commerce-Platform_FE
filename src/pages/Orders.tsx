import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PackageOpen, ShoppingBag } from 'lucide-react';
import { PAGE_SIZE } from '@/lib/constants';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { Button, EmptyState, Pagination, Tabs } from '@/components/ui';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { OrderCard, OrderCardSkeleton } from '@/components/account/OrderCard';
import { CancelOrderDialog } from '@/components/account/CancelOrderDialog';
import { useOrders } from '@/components/account/orderQueries';
import type { Order } from '@/types';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'shipped', label: 'Shipped' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];

const EMPTY_COPY: Record<string, { title: string; description: string }> = {
  all: {
    title: 'No orders yet',
    description: 'When you place your first order it will show up here with live tracking.',
  },
  pending: {
    title: 'Nothing pending',
    description: 'You have no orders waiting to be confirmed right now.',
  },
  shipped: {
    title: 'Nothing in transit',
    description: 'None of your orders are on the road at the moment.',
  },
  delivered: {
    title: 'No delivered orders',
    description: 'Once an order reaches you it will be filed here.',
  },
  cancelled: {
    title: 'No cancelled orders',
    description: 'Good news - you have not had to cancel anything.',
  },
};

export function Orders() {
  useDocumentTitle('Your orders');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const reduce = useReducedMotion();
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);

  const requested = searchParams.get('status') ?? 'all';
  const status = FILTERS.some((filter) => filter.id === requested) ? requested : 'all';
  const pageParam = Number.parseInt(searchParams.get('page') ?? '1', 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  const query = useOrders({ status, page, pageSize: PAGE_SIZE });
  const orders = query.data?.items ?? [];

  const updateParams = (next: { status?: string; page?: number }) => {
    const params = new URLSearchParams(searchParams);

    if (next.status !== undefined) {
      if (next.status === 'all') params.delete('status');
      else params.set('status', next.status);
      params.delete('page');
    }

    if (next.page !== undefined) {
      if (next.page <= 1) params.delete('page');
      else params.set('page', String(next.page));
    }

    setSearchParams(params);
  };

  const empty = EMPTY_COPY[status] ?? EMPTY_COPY.all!;

  return (
    <div className="container-page py-10 md:py-14">
      <PageHeader
        title="Your orders"
        description="Track deliveries, download invoices and cancel anything that has not shipped."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Orders' }]}
        actions={
          <Button
            variant="outline"
            onClick={() => navigate('/shop')}
            leftIcon={<ShoppingBag className="h-4 w-4" />}
          >
            Continue shopping
          </Button>
        }
      >
        <Tabs
          tabs={FILTERS}
          active={status}
          onChange={(id) => updateParams({ status: id })}
          className="max-w-full"
        />
      </PageHeader>

      {query.isLoading ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <OrderCardSkeleton key={index} />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          title="We could not load your orders"
          error={query.error}
          onRetry={() => void query.refetch()}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<PackageOpen />}
          title={empty.title}
          description={empty.description}
          action={
            <>
              {status !== 'all' && (
                <Button variant="outline" onClick={() => updateParams({ status: 'all' })}>
                  Show all orders
                </Button>
              )}
              <Button
                onClick={() => navigate('/shop')}
                leftIcon={<ShoppingBag className="h-4 w-4" />}
              >
                Start shopping
              </Button>
            </>
          }
        />
      ) : (
        <>
          <p className="sr-only" aria-live="polite">
            {query.data?.total ?? orders.length} orders found
          </p>

          <ul
            className={
              query.isFetching
                ? 'grid grid-cols-1 gap-6 opacity-60 transition-opacity xl:grid-cols-2'
                : 'grid grid-cols-1 gap-6 transition-opacity xl:grid-cols-2'
            }
          >
            {orders.map((order, index) => (
              <motion.li
                key={order.id}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
              >
                <OrderCard order={order} onCancel={setCancelTarget} />
              </motion.li>
            ))}
          </ul>

          <Pagination
            className="mt-10"
            page={query.data?.page ?? page}
            pages={query.data?.pages ?? 1}
            onChange={(next) => updateParams({ page: next })}
          />
        </>
      )}

      <CancelOrderDialog order={cancelTarget} onClose={() => setCancelTarget(null)} />
    </div>
  );
}

export default Orders;
