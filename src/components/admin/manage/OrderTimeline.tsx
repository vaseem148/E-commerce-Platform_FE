import { Check, Circle, XCircle } from 'lucide-react';
import { ORDER_PROGRESSION, ORDER_STATUS_MAP } from '@/lib/constants';
import { formatDateTime, formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { OrderStatus, OrderTimelineEntry } from '@/types';

export interface OrderTimelineProps {
  timeline: OrderTimelineEntry[];
  status: OrderStatus;
  className?: string;
}

interface Step {
  key: string;
  status: OrderStatus;
  label: string;
  note: string;
  at: string | null;
  done: boolean;
}

function isOrderStatus(value: string): value is OrderStatus {
  return value in ORDER_STATUS_MAP;
}

function buildSteps(timeline: OrderTimelineEntry[], status: OrderStatus): Step[] {
  const done: Step[] = timeline
    .filter((entry) => isOrderStatus(entry.status))
    .map((entry, index) => ({
      key: `done-${entry.status}-${entry.at}-${index}`,
      status: entry.status,
      label: ORDER_STATUS_MAP[entry.status].label,
      note: entry.note || ORDER_STATUS_MAP[entry.status].description,
      at: entry.at,
      done: true,
    }));

  if (status === 'cancelled') return done;

  const reached = new Set(done.map((step) => step.status));
  const currentIndex = ORDER_PROGRESSION.indexOf(status);

  const upcoming: Step[] = ORDER_PROGRESSION.filter(
    (step, index) => index > currentIndex && !reached.has(step),
  ).map((step) => ({
    key: `todo-${step}`,
    status: step,
    label: ORDER_STATUS_MAP[step].label,
    note: ORDER_STATUS_MAP[step].description,
    at: null,
    done: false,
  }));

  return [...done, ...upcoming];
}

/**
 * Vertical tracking timeline: everything the order has actually been through,
 * followed by the steps still ahead of it.
 */
export function OrderTimeline({ timeline, status, className }: OrderTimelineProps) {
  const steps = buildSteps(timeline, status);

  if (steps.length === 0) {
    return (
      <p className={cn('text-sm text-muted', className)}>
        No tracking events have been recorded for this order yet.
      </p>
    );
  }

  return (
    <ol className={cn('relative space-y-6', className)}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const cancelled = step.status === 'cancelled';

        return (
          <li key={step.key} className="relative flex gap-4">
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute left-[0.9375rem] top-8 h-[calc(100%+0.5rem)] w-px',
                  step.done ? 'bg-brand/35' : 'bg-border',
                )}
              />
            )}

            <span
              aria-hidden="true"
              className={cn(
                'relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full ring-4 ring-surface',
                cancelled
                  ? 'bg-danger/12 text-danger'
                  : step.done
                    ? 'bg-brand text-white'
                    : 'border border-dashed border-border bg-surface-2 text-muted',
              )}
            >
              {cancelled ? (
                <XCircle className="h-4 w-4" />
              ) : step.done ? (
                <Check className="h-4 w-4" />
              ) : (
                <Circle className="h-3 w-3" />
              )}
            </span>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p
                  className={cn(
                    'font-display text-sm font-semibold',
                    step.done ? 'text-text' : 'text-muted',
                  )}
                >
                  {step.label}
                </p>
                {step.at ? (
                  <time dateTime={step.at} className="text-xs text-muted">
                    {formatDateTime(step.at)}
                  </time>
                ) : (
                  <span className="text-xs italic text-muted">Pending</span>
                )}
              </div>

              <p className="mt-1 text-sm leading-relaxed text-muted">{step.note}</p>

              {step.at && (
                <p className="mt-0.5 text-xs text-muted/80">{formatRelative(step.at)}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default OrderTimeline;
