import type { ComponentType } from 'react';
import {
  BadgeCheck,
  Clock,
  PackageCheck,
  Truck,
  CheckCircle2,
  XCircle,
  CircleDot,
  type LucideProps,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ORDER_STATUS_MAP } from '@/lib/constants';
import type { OrderStatus } from '@/types';

export interface StatusPillProps {
  status: string;
  size?: 'sm' | 'md';
  className?: string;
}

const ICONS: Record<OrderStatus, ComponentType<LucideProps>> = {
  pending: Clock,
  confirmed: BadgeCheck,
  packed: PackageCheck,
  shipped: Truck,
  delivered: CheckCircle2,
  cancelled: XCircle,
};

function isOrderStatus(value: string): value is OrderStatus {
  return value in ORDER_STATUS_MAP;
}

/**
 * Order status shown as icon + color + text. Colour alone never carries the
 * meaning, so it stays readable for colour-vision-deficient users.
 */
export function StatusPill({ status, size = 'sm', className }: StatusPillProps) {
  const known = isOrderStatus(status);
  const meta = known ? ORDER_STATUS_MAP[status] : null;
  const Icon = known ? ICONS[status] : CircleDot;
  const label = meta?.label ?? status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-semibold',
        size === 'sm' ? 'h-6 px-2.5 text-[0.6875rem]' : 'h-7 px-3 text-xs',
        meta?.className ?? 'bg-surface-2 text-muted ring-1 ring-inset ring-border',
        className,
      )}
    >
      <Icon aria-hidden="true" className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      <span className="uppercase tracking-wide">{label}</span>
    </span>
  );
}

export default StatusPill;
