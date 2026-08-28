import { Select, Spinner } from '@/components/ui';
import { ORDER_STATUSES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { OrderStatus } from '@/types';

const STATUS_OPTIONS = ORDER_STATUSES.map((meta) => ({
  value: meta.value,
  label: meta.label,
}));

export interface OrderStatusSelectProps {
  value: OrderStatus;
  onChange: (status: OrderStatus) => void;
  /** Accessible name - must identify which order it controls. */
  label: string;
  disabled?: boolean;
  pending?: boolean;
  className?: string;
  id?: string;
}

function isOrderStatus(value: string): value is OrderStatus {
  return ORDER_STATUSES.some((meta) => meta.value === value);
}

/** Compact status dropdown used inline in the orders table. */
export function OrderStatusSelect({
  value,
  onChange,
  label,
  disabled = false,
  pending = false,
  className,
  id,
}: OrderStatusSelectProps) {
  return (
    <div className={cn('relative flex items-center gap-2', className)}>
      <Select
        id={id}
        options={STATUS_OPTIONS}
        value={value}
        aria-label={label}
        disabled={disabled || pending}
        onChange={(event) => {
          const next = event.target.value;
          if (isOrderStatus(next) && next !== value) onChange(next);
        }}
        className="h-9 min-w-[8.5rem] text-xs"
      />
      {pending && <Spinner size="sm" label="Updating status" />}
    </div>
  );
}

export default OrderStatusSelect;
