import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CreditCard,
  MapPin,
  Package,
  Printer,
  Receipt,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import { formatDateTime, formatPrice } from '@/lib/format';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PAYMENT_METHOD_MAP, PAYMENT_STATUS_LABELS } from '@/lib/constants';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  StatusPill,
  type BadgeVariant,
} from '@/components/ui';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { OrderTimeline } from '@/components/account/OrderTimeline';
import { InvoiceDocument } from '@/components/account/InvoiceDocument';
import { CancelOrderDialog } from '@/components/account/CancelOrderDialog';
import { canCancelOrder, useOrder } from '@/components/account/orderQueries';
import type { PaymentStatus } from '@/types';

const PAYMENT_BADGE: Record<PaymentStatus, BadgeVariant> = {
  paid: 'success',
  pending: 'warning',
  failed: 'danger',
  refunded: 'brand',
};

function OrderDetailSkeleton() {
  return (
    <div className="space-y-8">
      <Card>
        <CardBody className="py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-2">
                <Skeleton className="h-10 w-10 rounded-full" />
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <Card>
            <CardBody className="space-y-5">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4">
                  <Skeleton className="h-16 w-16 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </CardBody>
          </Card>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        </div>

        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    </div>
  );
}

interface SummaryRowProps {
  label: string;
  value: string;
  tone?: 'default' | 'success' | 'strong';
}

function SummaryRow({ label, value, tone = 'default' }: SummaryRowProps) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <span className={tone === 'strong' ? 'font-semibold text-text' : 'text-muted'}>{label}</span>
      <span
        className={
          tone === 'strong'
            ? 'font-display text-lg font-bold text-text'
            : tone === 'success'
              ? 'font-medium text-success'
              : 'font-medium text-text'
        }
      >
        {value}
      </span>
    </div>
  );
}

export function OrderDetail() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const query = useOrder(orderNumber);
  const order = query.data;
  useDocumentTitle(order ? `Order ${order.order_number}` : 'Order details');

  const [cancelOpen, setCancelOpen] = useState(false);

  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Orders', to: '/orders' },
    { label: orderNumber ?? 'Order' },
  ];

  if (query.isLoading) {
    return (
      <div className="container-page py-10 md:py-14">
        <PageHeader title="Order details" breadcrumbs={breadcrumbs} />
        <OrderDetailSkeleton />
      </div>
    );
  }

  if (query.isError || !order) {
    const notFound = !query.isError;

    return (
      <div className="container-page py-10 md:py-14">
        <PageHeader title="Order details" breadcrumbs={breadcrumbs} />

        {notFound ? (
          <EmptyState
            icon={<Package />}
            title="We could not find that order"
            description="The order number may be wrong, or the order belongs to another account."
            action={
              <Button onClick={() => navigate('/orders')} variant="outline">
                Back to your orders
              </Button>
            }
          />
        ) : (
          <>
            <ErrorState
              title="We could not load this order"
              error={query.error}
              onRetry={() => void query.refetch()}
            />
            <div className="mt-6 flex justify-center">
              <Button variant="ghost" onClick={() => navigate('/orders')}>
                Back to your orders
              </Button>
            </div>
          </>
        )}
      </div>
    );
  }

  const method = PAYMENT_METHOD_MAP[order.payment_method];
  const cancellable = canCancelOrder(order);
  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="container-page py-10 md:py-14">
      <PageHeader
        title={order.order_number}
        description={`Placed on ${formatDateTime(order.created_at)} - ${units} ${
          units === 1 ? 'unit' : 'units'
        } across ${order.items.length} ${order.items.length === 1 ? 'product' : 'products'}.`}
        breadcrumbs={breadcrumbs}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => window.print()}
              leftIcon={<Printer className="h-4 w-4" />}
            >
              Download invoice
            </Button>

            {cancellable && (
              <Button
                variant="danger"
                onClick={() => setCancelOpen(true)}
                leftIcon={<XCircle className="h-4 w-4" />}
              >
                Cancel order
              </Button>
            )}
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <StatusPill status={order.status} size="md" />
          <Badge variant={PAYMENT_BADGE[order.payment_status]} size="md">
            {PAYMENT_STATUS_LABELS[order.payment_status]}
          </Badge>
          {order.coupon_code && <Badge variant="accent" size="md">{order.coupon_code}</Badge>}
        </div>
      </PageHeader>

      <motion.section
        aria-labelledby="tracker-heading"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mb-8"
      >
        <Card>
          <CardHeader>
            <CardTitle id="tracker-heading" className="flex items-center gap-2">
              <Truck aria-hidden="true" className="h-4 w-4 text-brand" />
              Order progress
            </CardTitle>
          </CardHeader>
          <CardBody className="py-7">
            <OrderTimeline timeline={order.timeline} status={order.status} />
          </CardBody>
        </Card>
      </motion.section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag aria-hidden="true" className="h-4 w-4 text-brand" />
                Items in this order
              </CardTitle>
            </CardHeader>

            <CardBody className="p-0">
              <ul className="divide-y divide-border">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4 px-5 py-4 sm:px-6">
                    <Link
                      to={`/product/${item.slug}`}
                      className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                      aria-label={`View ${item.name}`}
                    >
                      <ImageWithFallback
                        src={item.image}
                        alt={item.name}
                        wrapperClassName="h-16 w-16 rounded-xl border border-border"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/product/${item.slug}`}
                        className="rounded text-sm font-medium text-text transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-muted">
                        {formatPrice(item.price)} &times; {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-semibold text-text">
                      {formatPrice(item.line_total)}
                    </p>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin aria-hidden="true" className="h-4 w-4 text-brand" />
                  Delivery address
                </CardTitle>
              </CardHeader>

              <CardBody>
                <address className="not-italic text-sm leading-relaxed text-muted">
                  <span className="block font-semibold text-text">{order.address.full_name}</span>
                  {order.address.line1}
                  {order.address.line2 && (
                    <>
                      <br />
                      {order.address.line2}
                    </>
                  )}
                  <br />
                  {order.address.city}, {order.address.state} {order.address.pincode}
                  <br />
                  <span className="mt-1 inline-block">{order.address.phone}</span>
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

              <CardBody className="space-y-3">
                <div>
                  <p className="text-sm font-semibold text-text">
                    {method?.label ?? order.payment_method}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">
                    {method?.description ?? 'Payment details are not available.'}
                  </p>
                </div>

                <Badge variant={PAYMENT_BADGE[order.payment_status]} size="md">
                  {PAYMENT_STATUS_LABELS[order.payment_status]}
                </Badge>
              </CardBody>
            </Card>
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt aria-hidden="true" className="h-4 w-4 text-brand" />
                Price breakdown
              </CardTitle>
            </CardHeader>

            <CardBody className="space-y-3">
              <SummaryRow label={`Subtotal (${units} units)`} value={formatPrice(order.subtotal)} />

              {order.discount > 0 && (
                <SummaryRow
                  label={order.coupon_code ? `Discount (${order.coupon_code})` : 'Discount'}
                  value={`- ${formatPrice(order.discount)}`}
                  tone="success"
                />
              )}

              <SummaryRow
                label="Shipping"
                value={order.shipping > 0 ? formatPrice(order.shipping) : 'Free'}
                tone={order.shipping > 0 ? 'default' : 'success'}
              />

              <SummaryRow label="GST" value={formatPrice(order.tax)} />

              <div className="border-t border-border pt-3">
                <SummaryRow label="Total" value={formatPrice(order.total)} tone="strong" />
              </div>

              <p className="pt-1 text-xs leading-relaxed text-muted">
                Invoice {order.order_number} &middot; generated{' '}
                {formatDateTime(order.created_at)}.
              </p>

              <Button
                fullWidth
                variant="outline"
                onClick={() => window.print()}
                leftIcon={<Printer className="h-4 w-4" />}
              >
                Download invoice
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>

      <InvoiceDocument order={order} />

      <CancelOrderDialog
        order={cancelOpen ? order : null}
        onClose={() => setCancelOpen(false)}
      />
    </div>
  );
}

export default OrderDetail;
