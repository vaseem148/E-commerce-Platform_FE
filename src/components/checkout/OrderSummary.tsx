import type { ReactNode } from 'react';
import { PartyPopper, ShieldCheck, Tag, Truck } from 'lucide-react';
import { Card, CardBody, Skeleton } from '@/components/ui';
import { formatPrice } from '@/lib/format';
import { FREE_SHIPPING_THRESHOLD, TAX_RATE } from '@/lib/constants';
import { clamp, cn } from '@/lib/utils';
import type { Cart } from '@/types';

export interface OrderSummaryProps {
  cart: Cart;
  title?: string;
  /** Slot under the totals - the coupon box on the cart page. */
  children?: ReactNode;
  /** Slot at the very bottom - the primary call to action. */
  footer?: ReactNode;
  /** Hide the "add X more for free delivery" meter (review step). */
  showShippingProgress?: boolean;
  /** Stick to the viewport on large screens. */
  sticky?: boolean;
  className?: string;
}

const GST_LABEL = `GST (${Math.round(TAX_RATE * 100)}%)`;

function SummaryRow({
  label,
  value,
  tone = 'default',
  icon,
}: {
  label: ReactNode;
  value: ReactNode;
  tone?: 'default' | 'success';
  icon?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <dt
        className={cn(
          'inline-flex items-center gap-1.5',
          tone === 'success' ? 'text-success' : 'text-muted',
        )}
      >
        {icon}
        {label}
      </dt>
      <dd
        className={cn(
          'font-medium tabular-nums',
          tone === 'success' ? 'text-success' : 'text-text',
        )}
      >
        {value}
      </dd>
    </div>
  );
}

/**
 * The money panel shared by the cart and every checkout step. All figures come
 * straight from the server-computed cart, so it can never drift from the API.
 */
export function OrderSummary({
  cart,
  title = 'Order summary',
  children,
  footer,
  showShippingProgress = true,
  sticky = true,
  className,
}: OrderSummaryProps) {
  const payable = Math.max(0, cart.subtotal - cart.discount);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - payable);
  const progress = clamp((payable / FREE_SHIPPING_THRESHOLD) * 100, 0, 100);
  const itemLabel = cart.count === 1 ? '1 item' : `${cart.count} items`;

  return (
    <Card className={cn(sticky && 'lg:sticky lg:top-24', className)}>
      <CardBody className="space-y-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-text">{title}</h2>
          <span className="text-xs font-medium text-muted">{itemLabel}</span>
        </div>

        {showShippingProgress && (
          <div className="space-y-2 rounded-xl bg-surface-2/70 p-3.5">
            <div className="flex items-start gap-2 text-xs">
              {remaining > 0 ? (
                <>
                  <Truck className="mt-px h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                  <span className="text-muted">
                    Add{' '}
                    <span className="font-semibold text-text">{formatPrice(remaining)}</span> more
                    for free shipping
                  </span>
                </>
              ) : (
                <>
                  <PartyPopper
                    className="mt-px h-3.5 w-3.5 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-success">
                    Free shipping unlocked on this order
                  </span>
                </>
              )}
            </div>

            <div
              role="progressbar"
              aria-label="Progress toward free shipping"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 w-full overflow-hidden rounded-full bg-border"
            >
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-500 ease-spring',
                  remaining > 0 ? 'bg-brand-gradient' : 'bg-success',
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <dl className="space-y-2.5">
          <SummaryRow label="Subtotal" value={formatPrice(cart.subtotal)} />

          {cart.discount > 0 && (
            <SummaryRow
              tone="success"
              icon={<Tag className="h-3.5 w-3.5" aria-hidden="true" />}
              label={cart.coupon ? `Coupon ${cart.coupon.code}` : 'Discount'}
              value={`-${formatPrice(cart.discount)}`}
            />
          )}

          <SummaryRow
            label="Shipping"
            value={
              cart.shipping === 0 ? (
                <span className="font-semibold text-success">Free</span>
              ) : (
                formatPrice(cart.shipping)
              )
            }
          />

          <SummaryRow label={GST_LABEL} value={formatPrice(cart.tax)} />

          <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3.5">
            <dt className="text-sm font-semibold text-text">Total</dt>
            <dd className="font-display text-xl font-bold tabular-nums text-text">
              {formatPrice(cart.total)}
            </dd>
          </div>
        </dl>

        {cart.discount > 0 && (
          <p className="rounded-xl bg-success/10 px-3 py-2 text-center text-xs font-semibold text-success">
            You are saving {formatPrice(cart.discount)} on this order
          </p>
        )}

        {children}

        {footer && <div className="space-y-3">{footer}</div>}

        <p className="flex items-center justify-center gap-1.5 text-[0.6875rem] text-muted">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Secure checkout &middot; Prices include all taxes
        </p>
      </CardBody>
    </Card>
  );
}

/** Loading placeholder shaped like the real summary. */
export function OrderSummarySkeleton({ className }: { className?: string }) {
  return (
    <Card className={cn('lg:sticky lg:top-24', className)}>
      <CardBody className="space-y-5">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-3">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-16" />
            </div>
          ))}
        </div>
        <Skeleton className="h-11 w-full rounded-xl" />
      </CardBody>
    </Card>
  );
}

export default OrderSummary;
