import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, type MotionProps } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  CreditCard,
  MapPin,
  Package,
  Ticket,
  Truck,
  User,
} from 'lucide-react';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Select,
  Skeleton,
  StatusPill,
} from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { ConfirmDialog } from '@/components/admin/manage/ConfirmDialog';
import { OrderTimeline } from '@/components/admin/manage/OrderTimeline';
import { PaymentBadge } from '@/components/admin/manage/PaymentBadge';
import { CardRow, Td, Th, TableShell } from '@/components/admin/manage/TableShell';
import { api, getErrorMessage } from '@/lib/api';
import { ORDER_STATUSES, ORDER_STATUS_MAP, PAYMENT_METHOD_MAP } from '@/lib/constants';
import { formatDateTime, formatPrice, formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import type { Order, OrderStatus } from '@/types';

const STATUS_OPTIONS = ORDER_STATUSES.map((meta) => ({ value: meta.value, label: meta.label }));

function isOrderStatus(value: string): value is OrderStatus {
  return value in ORDER_STATUS_MAP;
}

function DetailSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]" aria-busy="true">
      <span className="sr-only">Loading order</span>
      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft">
          <Skeleton className="h-4 w-32" />
          <div className="mt-5 space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="h-14 w-14 shrink-0 rounded-xl" />
                <div className="w-full space-y-2">
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
                <Skeleton className="h-3.5 w-20 shrink-0" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft">
          <Skeleton className="h-4 w-40" />
          <div className="mt-5 space-y-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex gap-4">
                <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                <div className="w-full space-y-2">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-48 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

interface TotalsRowProps {
  label: string;
  value: string;
  emphasis?: boolean;
  tone?: 'default' | 'success';
}

function TotalsRow({ label, value, emphasis = false, tone = 'default' }: TotalsRowProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 py-2',
        emphasis && 'border-t border-border pt-3',
      )}
    >
      <span className={cn('text-sm', emphasis ? 'font-semibold text-text' : 'text-muted')}>
        {label}
      </span>
      <span
        className={cn(
          'tabular-nums',
          emphasis ? 'font-display text-lg font-bold text-text' : 'text-sm font-medium',
          tone === 'success' ? 'text-success' : emphasis ? undefined : 'text-text',
        )}
      >
        {value}
      </span>
    </div>
  );
}

/** Full operational view of a single order, including the status control. */
export default function AdminOrderDetail() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  useDocumentTitle(orderNumber ? `Order ${orderNumber}` : 'Order');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const reduce = useReducedMotion();

  const [nextStatus, setNextStatus] = useState<OrderStatus>('pending');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const orderQuery = useQuery({
    queryKey: ['admin', 'orders', 'detail', orderNumber],
    queryFn: async () => {
      const { data } = await api.get<Order>(`/admin/orders/${orderNumber}`);
      return data;
    },
    enabled: Boolean(orderNumber),
  });

  const order = orderQuery.data;

  useEffect(() => {
    if (order) setNextStatus(order.status);
  }, [order]);

  const statusMutation = useMutation({
    mutationFn: async (status: OrderStatus) => {
      const { data } = await api.patch<Order>(`/admin/orders/${orderNumber}`, { status });
      return data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin', 'orders', 'detail', orderNumber], updated);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      setConfirmOpen(false);
      toast.success(
        `${updated.order_number} moved to ${ORDER_STATUS_MAP[updated.status].label.toLowerCase()}.`,
      );
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Could not update this order.'));
    },
  });

  const header = (
    <PageHeader
      title={orderNumber ?? 'Order'}
      description={
        order
          ? `Placed ${formatDateTime(order.created_at)} - ${formatRelative(order.created_at)}`
          : 'Order details, timeline and status controls.'
      }
      breadcrumbs={[
        { label: 'Admin', to: '/admin' },
        { label: 'Orders', to: '/admin/orders' },
        { label: orderNumber ?? 'Order' },
      ]}
      actions={
        <Button
          variant="outline"
          onClick={() => navigate('/admin/orders')}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back to orders
        </Button>
      }
    />
  );

  if (orderQuery.isPending) {
    return (
      <div className="mx-auto w-full max-w-7xl">
        {header}
        <DetailSkeleton />
      </div>
    );
  }

  if (orderQuery.isError || !order) {
    return (
      <div className="mx-auto w-full max-w-7xl">
        {header}
        <ErrorState
          title="Could not load this order"
          error={orderQuery.error}
          onRetry={() => void orderQuery.refetch()}
        />
        <div className="mt-4 flex justify-center">
          <Button variant="ghost" onClick={() => navigate('/admin/orders')}>
            Back to all orders
          </Button>
        </div>
      </div>
    );
  }

  const statusChanged = nextStatus !== order.status;
  const address = order.address;

  const sectionMotion: MotionProps = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4, ease: 'easeOut' },
      };

  return (
    <div className="mx-auto w-full max-w-7xl">
      {header}

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <StatusPill status={order.status} size="md" />
        <PaymentBadge status={order.payment_status} />
        {order.coupon_code && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/16 px-3 py-1 text-xs font-semibold text-accent ring-1 ring-inset ring-accent/30">
            <Ticket aria-hidden="true" className="h-3.5 w-3.5" />
            {order.coupon_code}
          </span>
        )}
      </div>

      <motion.div {...sectionMotion} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        {/* Main column ------------------------------------------------ */}
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package aria-hidden="true" className="h-4 w-4 text-brand" />
                Items ({order.items.length})
              </CardTitle>
            </CardHeader>

            <TableShell
              caption={`Items in order ${order.order_number}`}
              className="rounded-none border-0 shadow-none"
              minWidthClassName="min-w-[38rem]"
              head={
                <tr>
                  <Th>Product</Th>
                  <Th className="text-right">Unit price</Th>
                  <Th className="text-right">Qty</Th>
                  <Th className="text-right">Line total</Th>
                </tr>
              }
            >
              {order.items.map((item) => (
                <tr key={item.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <ImageWithFallback
                        src={item.image}
                        alt=""
                        wrapperClassName="h-12 w-12 shrink-0 rounded-xl border border-border"
                      />
                      <div className="min-w-0">
                        <Link
                          to={`/product/${item.slug}`}
                          className="block truncate font-medium text-text underline-offset-2 hover:text-brand hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-muted">Product #{item.product_id}</p>
                      </div>
                    </div>
                  </Td>
                  <Td className="whitespace-nowrap text-right text-muted">
                    {formatPrice(item.price)}
                  </Td>
                  <Td className="text-right tabular-nums">{item.quantity}</Td>
                  <Td className="whitespace-nowrap text-right font-medium">
                    {formatPrice(item.line_total)}
                  </Td>
                </tr>
              ))}
            </TableShell>

            <ul className="divide-y divide-border md:hidden">
              {order.items.map((item) => (
                <li key={item.id} className="px-5 py-4">
                  <div className="flex items-start gap-3">
                    <ImageWithFallback
                      src={item.image}
                      alt=""
                      wrapperClassName="h-14 w-14 shrink-0 rounded-xl border border-border"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/product/${item.slug}`}
                        className="block truncate font-medium text-text underline-offset-2 hover:text-brand hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatPrice(item.price)} x {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-medium text-text">
                      {formatPrice(item.line_total)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck aria-hidden="true" className="h-4 w-4 text-brand" />
                Tracking timeline
              </CardTitle>
              <p className="text-sm text-muted">
                {ORDER_STATUS_MAP[order.status].description}
              </p>
            </CardHeader>
            <CardBody>
              <OrderTimeline timeline={order.timeline} status={order.status} />
            </CardBody>
          </Card>
        </div>

        {/* Side column ------------------------------------------------ */}
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Update status</CardTitle>
              <p className="text-sm text-muted">
                Customers are shown every change on their order tracking page.
              </p>
            </CardHeader>
            <CardBody className="space-y-4">
              <Select
                label="Order status"
                options={STATUS_OPTIONS}
                value={nextStatus}
                disabled={statusMutation.isPending}
                onChange={(event) => {
                  const value = event.target.value;
                  if (isOrderStatus(value)) setNextStatus(value);
                }}
              />

              <Button
                fullWidth
                disabled={!statusChanged}
                loading={statusMutation.isPending}
                onClick={() => setConfirmOpen(true)}
              >
                {statusChanged ? 'Review and update' : 'Status is up to date'}
              </Button>

              {nextStatus === 'cancelled' && statusChanged && (
                <p className="rounded-xl border border-warning/25 bg-warning/8 px-3.5 py-3 text-xs leading-relaxed text-warning">
                  Cancelling returns every item to stock, and a paid order is marked as refunded.
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User aria-hidden="true" className="h-4 w-4 text-brand" />
                Customer
              </CardTitle>
            </CardHeader>
            <CardBody className="divide-y divide-border">
              <CardRow label="Name">{address.full_name}</CardRow>
              <CardRow label="Phone">
                <a
                  href={`tel:${address.phone}`}
                  className="underline-offset-2 hover:text-brand hover:underline"
                >
                  {address.phone}
                </a>
              </CardRow>
              <CardRow label="Order placed">{formatDateTime(order.created_at)}</CardRow>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin aria-hidden="true" className="h-4 w-4 text-brand" />
                Shipping address
              </CardTitle>
            </CardHeader>
            <CardBody>
              <address className="text-sm not-italic leading-relaxed text-muted">
                <span className="block font-medium text-text">{address.full_name}</span>
                {address.line1}
                <br />
                {address.line2 && (
                  <>
                    {address.line2}
                    <br />
                  </>
                )}
                {address.city}, {address.state} {address.pincode}
              </address>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard aria-hidden="true" className="h-4 w-4 text-brand" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted">
                  {PAYMENT_METHOD_MAP[order.payment_method].label}
                </span>
                <PaymentBadge status={order.payment_status} />
              </div>

              <div className="divide-y divide-border">
                <TotalsRow label="Subtotal" value={formatPrice(order.subtotal)} />
                {order.discount > 0 && (
                  <TotalsRow
                    label={order.coupon_code ? `Discount (${order.coupon_code})` : 'Discount'}
                    value={`- ${formatPrice(order.discount)}`}
                    tone="success"
                  />
                )}
                <TotalsRow
                  label="Shipping"
                  value={order.shipping > 0 ? formatPrice(order.shipping) : 'Free'}
                />
                <TotalsRow label="Tax (GST)" value={formatPrice(order.tax)} />
                <TotalsRow label="Total paid" value={formatPrice(order.total)} emphasis />
              </div>
            </CardBody>
          </Card>
        </div>
      </motion.div>

      <ConfirmDialog
        open={confirmOpen}
        title="Update this order?"
        confirmLabel="Update status"
        tone={nextStatus === 'cancelled' ? 'danger' : 'primary'}
        loading={statusMutation.isPending}
        onClose={() => {
          if (!statusMutation.isPending) setConfirmOpen(false);
        }}
        onConfirm={() => statusMutation.mutate(nextStatus)}
        description={
          <div className="space-y-3 text-sm leading-relaxed text-muted">
            <p>
              Order <span className="font-mono font-semibold text-text">{order.order_number}</span>{' '}
              will move from{' '}
              <span className="font-medium text-text">{ORDER_STATUS_MAP[order.status].label}</span>{' '}
              to{' '}
              <span className="font-medium text-text">{ORDER_STATUS_MAP[nextStatus].label}</span>.
            </p>
            <p>{ORDER_STATUS_MAP[nextStatus].description}</p>
            {nextStatus === 'cancelled' && (
              <p className="font-medium text-danger">
                Every item goes back into stock and a paid order is marked refunded.
              </p>
            )}
          </div>
        }
      />
    </div>
  );
}
