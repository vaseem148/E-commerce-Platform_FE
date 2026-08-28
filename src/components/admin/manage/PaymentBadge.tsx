import { Badge, type BadgeVariant } from '@/components/ui';
import { PAYMENT_METHOD_MAP, PAYMENT_STATUS_LABELS } from '@/lib/constants';
import type { PaymentMethod, PaymentStatus } from '@/types';

const VARIANTS: Record<PaymentStatus, BadgeVariant> = {
  pending: 'warning',
  paid: 'success',
  failed: 'danger',
  refunded: 'brand',
};

export interface PaymentBadgeProps {
  status: PaymentStatus;
  /** Renders the method name underneath, e.g. "UPI". */
  method?: PaymentMethod;
  className?: string;
}

/** Payment state as a badge, optionally with the method it was taken by. */
export function PaymentBadge({ status, method, className }: PaymentBadgeProps) {
  const badge = (
    <Badge variant={VARIANTS[status]} className={method ? undefined : className}>
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );

  if (!method) return badge;

  return (
    <span className={className}>
      {badge}
      <span className="mt-1 block text-xs text-muted">{PAYMENT_METHOD_MAP[method].label}</span>
    </span>
  );
}

export default PaymentBadge;
