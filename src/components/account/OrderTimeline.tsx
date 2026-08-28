import type { ComponentType } from 'react';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  PackageCheck,
  Truck,
  XCircle,
  type LucideProps,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDateTime } from '@/lib/format';
import { ORDER_PROGRESSION, ORDER_STATUS_MAP } from '@/lib/constants';
import { useIsDesktop, useReducedMotion } from '@/hooks/useMediaQuery';
import type { OrderStatus, OrderTimelineEntry } from '@/types';

const STAGE_ICONS: Record<OrderStatus, ComponentType<LucideProps>> = {
  pending: Clock,
  confirmed: BadgeCheck,
  packed: PackageCheck,
  shipped: Truck,
  delivered: CheckCircle2,
  cancelled: XCircle,
};

const STAGE_LABELS: Record<OrderStatus, string> = {
  pending: 'Order placed',
  confirmed: 'Confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

type StageState = 'complete' | 'current' | 'upcoming';

interface Stage {
  status: OrderStatus;
  label: string;
  note: string;
  at: string | null;
  state: StageState;
}

const STATE_LABELS: Record<StageState, string> = {
  complete: 'Completed',
  current: 'Current stage',
  upcoming: 'Not reached yet',
};

/** Merge the recorded timeline with the full happy-path ladder. */
function buildStages(timeline: OrderTimelineEntry[], status: OrderStatus): Stage[] {
  const recorded = new Map<OrderStatus, OrderTimelineEntry>();
  timeline.forEach((entry) => {
    if (!recorded.has(entry.status)) recorded.set(entry.status, entry);
  });

  const cancelled = status === 'cancelled';
  const reached = ORDER_PROGRESSION.indexOf(status);

  const stages: Stage[] = ORDER_PROGRESSION.map((value, index) => {
    const entry = recorded.get(value);

    let state: StageState;
    if (cancelled) {
      state = entry ? 'complete' : 'upcoming';
    } else if (index < reached) {
      state = 'complete';
    } else if (index === reached) {
      state = 'current';
    } else {
      state = 'upcoming';
    }

    return {
      status: value,
      label: STAGE_LABELS[value],
      note: entry?.note || ORDER_STATUS_MAP[value].description,
      at: entry?.at ?? null,
      state,
    };
  });

  if (cancelled) {
    const entry = recorded.get('cancelled');
    stages.push({
      status: 'cancelled',
      label: STAGE_LABELS.cancelled,
      note: entry?.note || ORDER_STATUS_MAP.cancelled.description,
      at: entry?.at ?? null,
      state: 'current',
    });
  }

  return stages;
}

function markerClasses(stage: Stage): string {
  if (stage.status === 'cancelled') {
    return 'bg-danger text-white ring-4 ring-danger/20';
  }
  if (stage.state === 'complete') return 'bg-brand text-white';
  if (stage.state === 'current') return 'bg-brand-gradient text-white ring-4 ring-brand/20';
  return 'border border-dashed border-border bg-surface-2 text-muted';
}

function railClasses(filled: boolean, cancelled: boolean): string {
  if (!filled) return 'bg-border';
  return cancelled ? 'bg-danger/60' : 'bg-brand';
}

export interface OrderTimelineProps {
  timeline: OrderTimelineEntry[];
  status: OrderStatus;
  className?: string;
}

/**
 * Progress tracker for one order: horizontal on desktop, vertical on mobile.
 * Completed, current and upcoming stages are distinguished by icon, weight and
 * an explicit screen-reader label - never colour alone.
 */
export function OrderTimeline({ timeline, status, className }: OrderTimelineProps) {
  const isDesktop = useIsDesktop();
  const reduce = useReducedMotion();
  const stages = buildStages(timeline, status);
  const cancelled = status === 'cancelled';

  if (isDesktop) {
    return (
      <ol className={cn('flex items-start', className)}>
        {stages.map((stage, index) => {
          const Icon = STAGE_ICONS[stage.status];
          const filled = stage.state !== 'upcoming';

          return (
            <motion.li
              key={stage.status}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="relative min-w-0 flex-1 px-1 text-center"
            >
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute right-1/2 top-5 h-0.5 w-full',
                    railClasses(filled, cancelled),
                  )}
                />
              )}

              <span
                className={cn(
                  'relative z-10 mx-auto flex h-10 w-10 items-center justify-center rounded-full transition-colors',
                  markerClasses(stage),
                )}
              >
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>

              <p
                className={cn(
                  'mt-3 text-sm font-semibold',
                  stage.state === 'upcoming' ? 'text-muted' : 'text-text',
                )}
              >
                {stage.label}
                <span className="sr-only"> - {STATE_LABELS[stage.state]}</span>
              </p>

              <p className="mt-0.5 text-xs text-muted">
                {stage.at ? formatDateTime(stage.at) : 'Pending'}
              </p>

              <p className="mx-auto mt-1.5 max-w-[15rem] text-pretty text-xs leading-relaxed text-muted/80">
                {stage.note}
              </p>
            </motion.li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol className={cn('relative', className)}>
      {stages.map((stage, index) => {
        const Icon = STAGE_ICONS[stage.status];
        const nextStage = stages[index + 1];
        const railFilled = nextStage ? nextStage.state !== 'upcoming' : false;

        return (
          <motion.li
            key={stage.status}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex gap-4 pb-6 last:pb-0"
          >
            {nextStage && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute bottom-0 left-[1.1875rem] top-11 w-0.5',
                  railClasses(railFilled, cancelled),
                )}
              />
            )}

            <span
              className={cn(
                'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                markerClasses(stage),
              )}
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
            </span>

            <div className="min-w-0 pt-1.5">
              <p
                className={cn(
                  'text-sm font-semibold',
                  stage.state === 'upcoming' ? 'text-muted' : 'text-text',
                )}
              >
                {stage.label}
                <span className="sr-only"> - {STATE_LABELS[stage.state]}</span>
              </p>

              <p className="mt-0.5 text-xs text-muted">
                {stage.at ? formatDateTime(stage.at) : 'Pending'}
              </p>

              <p className="mt-1 text-pretty text-xs leading-relaxed text-muted/80">{stage.note}</p>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

export default OrderTimeline;
