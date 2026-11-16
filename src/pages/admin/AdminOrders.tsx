import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ChevronRight, Receipt } from 'lucide-react';
import { Button, EmptyState, StatusPill, Tabs, type TabItem } from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import {
  CardRow,
  MobileList,
  Td,
  Th,
  TableShell,
  rowMotion,
} from '@/components/admin/manage/TableShell';
import { TableSkeleton } from '@/components/admin/manage/TableSkeleton';
import { ManageToolbar } from '@/components/admin/manage/ManageToolbar';
import { SearchField } from '@/components/admin/manage/SearchField';
import { PaginationBar } from '@/components/admin/manage/PaginationBar';
import { PaymentBadge } from '@/components/admin/manage/PaymentBadge';
import { OrderStatusSelect } from '@/components/admin/manage/OrderStatusSelect';
import { api, getErrorMessage } from '@/lib/api';
import { ADMIN_PAGE_SIZE, ORDER_STATUSES, ORDER_STATUS_MAP } from '@/lib/constants';
import { formatDate, formatPrice, formatRelative } from '@/lib/format';
import { buildQuery } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import type { Order, OrderStatus, Paginated } from '@/types';

const TABS: TabItem[] = [
  { id: 'all', label: 'All orders' },
  ...ORDER_STATUSES.map((meta) => ({ id: meta.value, label: meta.label })),
];

interface OrderQueryParams {
  status: string;
  search: string;
  page: number;
}

interface StatusUpdate {
  orderNumber: string;
  status: OrderStatus;
}

function itemCount(order: Order): number {
  return order.items.reduce((total, item) => total + item.quantity, 0);
}

/** Order operations: filter by lifecycle stage and move orders forward. */
export default function AdminOrders() {
  useDocumentTitle('Manage orders');
  const queryClient = useQueryClient();
  const reduce = useReducedMotion();

  const [status, setStatus] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);

  const search = useDebounce(searchInput.trim(), 350);

  useEffect(() => {
    setPage(1);
  }, [status, search]);

  const params = useMemo<OrderQueryParams>(() => ({ status, search, page }), [status, search, page]);
  const queryKey = useMemo(() => ['admin', 'orders', 'list', params] as const, [params]);

  const ordersQuery = useQuery({
    queryKey,
    queryFn: async () => {
      const query = buildQuery({
        status: params.status === 'all' ? '' : params.status,
        search: params.search,
        page: params.page,
        page_size: ADMIN_PAGE_SIZE,
      });
      const { data } = await api.get<Paginated<Order>>(`/admin/orders?${query}`);
      return data;
    },
    placeholderData: keepPreviousData,
  });

  const statusMutation = useMutation({
    mutationFn: async ({ orderNumber, status: next }: StatusUpdate) => {
      const { data } = await api.patch<Order>(`/admin/orders/${orderNumber}`, { status: next });
      return data;
    },
    onMutate: async ({ orderNumber, status: next }: StatusUpdate) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Paginated<Order>>(queryKey);

      if (previous) {
        queryClient.setQueryData<Paginated<Order>>(queryKey, {
          ...previous,
          items: previous.items.map((order) =>
            order.order_number === orderNumber ? { ...order, status: next } : order,
          ),
        });
      }

      return { previous };
    },
    onError: (error: unknown, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(getErrorMessage(error, 'Could not update that order.'));
    },
    onSuccess: (order) => {
      toast.success(
        `${order.order_number} is now ${ORDER_STATUS_MAP[order.status].label.toLowerCase()}.`,
      );
      queryClient.setQueryData(['admin', 'orders', 'detail', order.order_number], order);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });

  const updatingOrder = statusMutation.isPending ? statusMutation.variables?.orderNumber : undefined;

  const data = ordersQuery.data;
  const orders = data?.items ?? [];
  const hasFilters = Boolean(search) || status !== 'all';

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader
        title="Orders"
        description="Track every order through the pipeline and move it to the next stage."
      />

      <Tabs tabs={TABS} active={status} onChange={setStatus} className="mb-4" />

      <ManageToolbar
        className="mb-5"
        search={
          <SearchField
            id="admin-order-search"
            label="Search orders by number or customer"
            placeholder="Order number, customer or phone..."
            value={searchInput}
            onChange={setSearchInput}
          />
        }
      />

      {ordersQuery.isPending ? (
        <TableSkeleton rows={ADMIN_PAGE_SIZE} columns={7} mobileRows={5} />
      ) : ordersQuery.isError ? (
        <ErrorState
          title="Could not load orders"
          error={ordersQuery.error}
          onRetry={() => void ordersQuery.refetch()}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Receipt />}
          title={hasFilters ? 'No orders match those filters' : 'No orders yet'}
          description={
            hasFilters
              ? 'Try another search term, or switch back to the "All orders" tab.'
              : 'Orders placed on the storefront will show up here in real time.'
          }
          action={
            hasFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchInput('');
                  setStatus('all');
                }}
              >
                Clear filters
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <TableShell
            caption="Orders with their customer, totals, status and payment state"
            minWidthClassName="min-w-[70rem]"
            head={
              <tr>
                <Th>Order</Th>
                <Th>Customer</Th>
                <Th>Placed</Th>
                <Th className="text-right">Items</Th>
                <Th className="text-right">Total</Th>
                <Th>Status</Th>
                <Th>Payment</Th>
                <Th>Update status</Th>
              </tr>
            }
          >
            {orders.map((order, index) => (
              <motion.tr
                key={order.id}
                {...rowMotion(index, reduce)}
                className="transition-colors hover:bg-surface-2/40"
              >
                <Td>
                  <Link
                    to={`/admin/orders/${order.order_number}`}
                    className="font-mono text-sm font-semibold text-brand underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    {order.order_number}
                  </Link>
                  <p className="text-xs text-muted">{formatRelative(order.created_at)}</p>
                </Td>
                <Td>
                  <p className="max-w-[12rem] truncate font-medium">{order.address.full_name}</p>
                  <p className="text-xs text-muted">{order.address.phone}</p>
                </Td>
                <Td className="whitespace-nowrap text-muted">{formatDate(order.created_at)}</Td>
                <Td className="text-right tabular-nums text-muted">{itemCount(order)}</Td>
                <Td className="whitespace-nowrap text-right font-medium">
                  {formatPrice(order.total)}
                </Td>
                <Td>
                  <StatusPill status={order.status} />
                </Td>
                <Td>
                  <PaymentBadge status={order.payment_status} method={order.payment_method} />
                </Td>
                <Td>
                  <OrderStatusSelect
                    value={order.status}
                    label={`Update status for order ${order.order_number}`}
                    pending={updatingOrder === order.order_number}
                    disabled={statusMutation.isPending && updatingOrder !== order.order_number}
                    onChange={(next) =>
                      statusMutation.mutate({ orderNumber: order.order_number, status: next })
                    }
                  />
                </Td>
              </motion.tr>
            ))}
          </TableShell>

          <MobileList>
            {orders.map((order, index) => (
              <motion.li
                key={order.id}
                {...rowMotion(index, reduce)}
                className="rounded-2xl border border-border bg-surface p-4 shadow-soft"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/admin/orders/${order.order_number}`}
                      className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-brand underline-offset-2 hover:underline"
                    >
                      {order.order_number}
                      <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                    <p className="truncate text-sm text-text">{order.address.full_name}</p>
                    <p className="text-xs text-muted">{formatDate(order.created_at)}</p>
                  </div>
                  <StatusPill status={order.status} />
                </div>

                <div className="mt-3 divide-y divide-border border-t border-border pt-1">
                  <CardRow label="Items">{itemCount(order)}</CardRow>
                  <CardRow label="Total">
                    <span className="font-medium">{formatPrice(order.total)}</span>
                  </CardRow>
                  <CardRow label="Payment">
                    <PaymentBadge status={order.payment_status} method={order.payment_method} />
                  </CardRow>
                </div>

                <div className="mt-3">
                  <OrderStatusSelect
                    className="w-full"
                    value={order.status}
                    label={`Update status for order ${order.order_number}`}
                    pending={updatingOrder === order.order_number}
                    disabled={statusMutation.isPending && updatingOrder !== order.order_number}
                    onChange={(next) =>
                      statusMutation.mutate({ orderNumber: order.order_number, status: next })
                    }
                  />
                </div>
              </motion.li>
            ))}
          </MobileList>

          <PaginationBar
            className="mt-6"
            page={data?.page ?? page}
            pages={data?.pages ?? 1}
            total={data?.total ?? 0}
            pageSize={data?.page_size ?? ADMIN_PAGE_SIZE}
            onChange={setPage}
            noun="orders"
          />
        </>
      )}
    </div>
  );
}
