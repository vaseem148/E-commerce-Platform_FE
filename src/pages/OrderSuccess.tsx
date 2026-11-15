import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Check,
  Copy,
  MapPin,
  PackageSearch,
  Receipt,
  Truck,
} from 'lucide-react';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  StatusPill,
} from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { AddressCard } from '@/components/checkout/AddressCard';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { api } from '@/lib/api';
import { PAYMENT_METHOD_MAP, PAYMENT_STATUS_LABELS } from '@/lib/constants';
import { formatDate, formatDateTime, formatPrice, parseApiDate } from '@/lib/format';
import type { Order } from '@/types';

const DELIVERY_DAYS = 5;

function deliveryEstimate(createdAt: string): Date {
  const estimate = new Date(parseApiDate(createdAt) ?? new Date());
  estimate.setDate(estimate.getDate() + DELIVERY_DAYS);
  return estimate;
}

/* ------------------------------------------------------------------ */
/* Celebration                                                         */
/* ------------------------------------------------------------------ */

function SuccessMark() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
      {!reduceMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0.6, opacity: 0.5 }}
          animate={{ scale: 1.35, opacity: 0 }}
          transition={{ duration: 1.4, ease: 'easeOut', repeat: 1 }}
          className="absolute inset-0 rounded-full bg-success/30"
        />
      )}

      <motion.span
        initial={reduceMotion ? false : { scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex h-24 w-24 items-center justify-center rounded-full bg-success/12 ring-1 ring-inset ring-success/30"
      >
        <svg
          viewBox="0 0 52 52"
          className="h-12 w-12 text-success"
          fill="none"
          role="img"
          aria-label="Order confirmed"
        >
          <motion.circle
            cx="26"
            cy="26"
            r="23"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeOpacity="0.35"
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
          <motion.path
            d="M16 27.5l7 7 13-15"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.35, ease: 'easeOut' }}
          />
        </svg>
      </motion.span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Loading                                                             */
/* ------------------------------------------------------------------ */

function OrderSuccessSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="flex flex-col items-center">
        <Skeleton className="h-24 w-24 rounded-full" />
        <Skeleton className="mt-6 h-8 w-72" />
        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
        <Skeleton className="mt-6 h-11 w-64 rounded-xl" />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <Skeleton className="h-5 w-40" />
          <div className="mt-5 space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="h-14 w-14 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <Skeleton className="h-5 w-32" />
          <div className="mt-5 space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex justify-between gap-3">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-16" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function OrderSuccess() {
  useDocumentTitle('Order placed');
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const reduceMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const { data: order, isLoading, isError, error, refetch } = useQuery<Order>({
    queryKey: ['orders', 'detail', orderNumber ?? ''],
    queryFn: async () => {
      const { data } = await api.get<Order>(`/orders/${orderNumber}`);
      return data;
    },
    enabled: Boolean(orderNumber),
  });

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(order.order_number);
      setCopied(true);
      toast.success('Order number copied');
    } catch {
      toast.error('Could not copy the order number.');
    }
  };

  if (isLoading) {
    return (
      <div className="container-page py-10 md:py-16">
        <OrderSuccessSkeleton />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container-page py-10 md:py-16">
        <ErrorState
          title="We could not load this order"
          error={error}
          onRetry={() => void refetch()}
        />
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/orders">
            <Button variant="outline">View all orders</Button>
          </Link>
          <Link to="/shop">
            <Button variant="ghost">Continue shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-page py-10 md:py-16">
        <EmptyState
          icon={<PackageSearch />}
          title="Order not found"
          description="We could not find an order with that number on your account."
          action={
            <Link to="/orders">
              <Button>View your orders</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const firstName = order.address.full_name.trim().split(/\s+/)[0] ?? 'there';
  const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="container-page py-10 md:py-16">
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center text-center"
      >
        <SuccessMark />

        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-text sm:text-4xl">
          Thank you, {firstName}!
        </h1>
        <p className="mt-3 max-w-xl text-pretty text-sm leading-relaxed text-muted sm:text-base">
          Your order is confirmed and we have started getting it ready. A confirmation with all the
          details is on its way to your inbox.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 shadow-soft">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">Order</span>
            <span className="font-display text-sm font-bold tabular-nums text-text">
              {order.order_number}
            </span>
            <button
              type="button"
              onClick={() => void handleCopy()}
              aria-label={`Copy order number ${order.order_number}`}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand transition-colors hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
          </div>

          <StatusPill status={order.status} size="md" />
        </div>

        <p className="mt-4 flex items-center gap-2 rounded-xl bg-success/10 px-4 py-2.5 text-sm font-medium text-success">
          <Truck className="h-4 w-4" aria-hidden="true" />
          Estimated delivery by {formatDate(deliveryEstimate(order.created_at))}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to={`/orders/${order.order_number}`}>
            <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Track order
            </Button>
          </Link>
          <Link to="/shop">
            <Button size="lg" variant="outline">
              Continue shopping
            </Button>
          </Link>
        </div>
      </motion.header>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.12, ease: [0.16, 1, 0.3, 1] }}
        className="mt-12 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                {itemCount === 1 ? '1 item' : `${itemCount} items`} in this order
              </CardTitle>
              <p className="text-sm text-muted">Placed on {formatDateTime(order.created_at)}</p>
            </CardHeader>

            <CardBody className="p-0 sm:p-0">
              <ul className="divide-y divide-border">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
                    <Link
                      to={`/product/${item.slug}`}
                      aria-label={`View ${item.name}`}
                      className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      <ImageWithFallback
                        src={item.image}
                        alt={item.name}
                        wrapperClassName="h-14 w-14 rounded-lg border border-border"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/product/${item.slug}`}
                        className="line-clamp-2-safe rounded text-sm font-medium text-text transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatPrice(item.price)} &times; {item.quantity}
                      </p>
                    </div>

                    <span className="shrink-0 text-sm font-semibold tabular-nums text-text">
                      {formatPrice(item.line_total)}
                    </span>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted" aria-hidden="true" />
                Shipping to
              </CardTitle>
            </CardHeader>
            <CardBody>
              <AddressCard address={order.address} className="border-none bg-surface-2/50" />
            </CardBody>
          </Card>
        </div>

        <Card className="lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-muted" aria-hidden="true" />
              Payment summary
            </CardTitle>
          </CardHeader>

          <CardBody className="space-y-4">
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-medium tabular-nums text-text">
                  {formatPrice(order.subtotal)}
                </dd>
              </div>

              {order.discount > 0 && (
                <div className="flex items-center justify-between gap-3 text-success">
                  <dt>{order.coupon_code ? `Coupon ${order.coupon_code}` : 'Discount'}</dt>
                  <dd className="font-medium tabular-nums">-{formatPrice(order.discount)}</dd>
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Shipping</dt>
                <dd className="font-medium tabular-nums text-text">
                  {order.shipping === 0 ? (
                    <span className="font-semibold text-success">Free</span>
                  ) : (
                    formatPrice(order.shipping)
                  )}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">GST (5%)</dt>
                <dd className="font-medium tabular-nums text-text">{formatPrice(order.tax)}</dd>
              </div>

              <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3">
                <dt className="text-sm font-semibold text-text">Total paid</dt>
                <dd className="font-display text-xl font-bold tabular-nums text-text">
                  {formatPrice(order.total)}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl bg-surface-2/70 p-3.5 text-sm">
              <p className="font-medium text-text">
                {PAYMENT_METHOD_MAP[order.payment_method].label}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {PAYMENT_STATUS_LABELS[order.payment_status]}
              </p>
            </div>

            <Link to={`/orders/${order.order_number}`} className="block">
              <Button fullWidth variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
                View order details
              </Button>
            </Link>
          </CardBody>
        </Card>
      </motion.div>
    </div>
  );
}

export default OrderSuccess;
