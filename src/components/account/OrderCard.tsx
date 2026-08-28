import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CreditCard, XCircle } from 'lucide-react';
import { formatDate, formatPrice, formatRelative } from '@/lib/format';
import { PAYMENT_METHOD_MAP, PAYMENT_STATUS_LABELS } from '@/lib/constants';
import { truncate } from '@/lib/utils';
import { Button, Card, CardBody, Skeleton, StatusPill } from '@/components/ui';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { canCancelOrder } from './orderQueries';
import type { Order } from '@/types';

const MAX_THUMBNAILS = 4;

export interface OrderCardProps {
  order: Order;
  onCancel: (order: Order) => void;
}

/** One row of order history: identity, thumbnails, total and actions. */
export function OrderCard({ order, onCancel }: OrderCardProps) {
  const navigate = useNavigate();

  const thumbnails = order.items.slice(0, MAX_THUMBNAILS);
  const overflow = order.items.length - thumbnails.length;
  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const firstItem = order.items[0];
  const detailPath = `/orders/${encodeURIComponent(order.order_number)}`;

  return (
    <Card hover className="h-full">
      <CardBody className="flex h-full flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to={detailPath}
                className="rounded font-display text-base font-bold tracking-tight text-text transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                {order.order_number}
              </Link>
              <StatusPill status={order.status} />
            </div>

            <p className="mt-1.5 text-sm text-muted">
              Placed {formatDate(order.created_at)}
              <span aria-hidden="true"> &middot; </span>
              {formatRelative(order.created_at)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-wide text-muted">
              Order total
            </p>
            <p className="font-display text-lg font-bold tracking-tight text-text">
              {formatPrice(order.total)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <ul className="flex items-center -space-x-3" aria-hidden="true">
            {thumbnails.map((item) => (
              <li key={item.id}>
                <ImageWithFallback
                  src={item.image}
                  alt=""
                  wrapperClassName="h-12 w-12 rounded-xl ring-2 ring-surface"
                />
              </li>
            ))}

            {overflow > 0 && (
              <li className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-2 text-xs font-semibold text-muted ring-2 ring-surface">
                +{overflow}
              </li>
            )}
          </ul>

          <p className="min-w-0 flex-1 text-sm text-muted">
            {firstItem ? (
              <>
                <span className="font-medium text-text">{truncate(firstItem.name, 42)}</span>
                {order.items.length > 1 && (
                  <span> and {order.items.length - 1} more</span>
                )}
                <span aria-hidden="true"> &middot; </span>
                <span>
                  {units} {units === 1 ? 'unit' : 'units'}
                </span>
              </>
            ) : (
              'No items recorded on this order.'
            )}
          </p>
        </div>

        <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
          <CreditCard aria-hidden="true" className="h-3.5 w-3.5" />
          {PAYMENT_METHOD_MAP[order.payment_method]?.label ?? order.payment_method}
          <span aria-hidden="true">&middot;</span>
          <span
            className={
              order.payment_status === 'paid'
                ? 'font-medium text-success'
                : order.payment_status === 'failed'
                  ? 'font-medium text-danger'
                  : 'font-medium text-muted'
            }
          >
            {PAYMENT_STATUS_LABELS[order.payment_status]}
          </span>
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-border pt-4">
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(detailPath)}
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
          >
            View details
          </Button>

          {canCancelOrder(order) && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onCancel(order)}
              className="text-danger hover:bg-danger/10 hover:text-danger"
              leftIcon={<XCircle className="h-3.5 w-3.5" />}
            >
              Cancel order
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

/** Skeleton mirroring the OrderCard layout. */
export function OrderCardSkeleton() {
  return (
    <Card>
      <CardBody className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3.5 w-52" />
          </div>
          <Skeleton className="h-6 w-24" />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex -space-x-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-12 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-3.5 w-40" />
        </div>

        <Skeleton className="h-3 w-32" />

        <div className="flex gap-3 border-t border-border pt-4">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-28" />
        </div>
      </CardBody>
    </Card>
  );
}

export default OrderCard;
