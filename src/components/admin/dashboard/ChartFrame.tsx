import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Card, CardBody, CardHeader, CardTitle, EmptyState } from '@/components/ui';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { useUIStore } from '@/store/ui';
import { CHART_COLORS, type ChartPalette } from '@/lib/constants';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Palette                                                             */
/* ------------------------------------------------------------------ */

/**
 * The CVD-validated chart palette for the theme that is currently applied.
 * Reading it from the UI store means every chart repaints the moment the
 * admin flips the theme switch in the topbar.
 */
export function useChartPalette(): ChartPalette {
  const theme = useUIStore((state) => state.theme);
  return CHART_COLORS[theme];
}

/** Recharts axis tick styling shared by every chart on the dashboard. */
export function axisTick(palette: ChartPalette): {
  fill: string;
  fontSize: number;
} {
  return { fill: palette.axis, fontSize: 12 };
}

/* ------------------------------------------------------------------ */
/* Entrance animation                                                  */
/* ------------------------------------------------------------------ */

export interface RiseProps {
  /** Position in the stagger sequence (0.05s apart). */
  index?: number;
  className?: string;
  children: ReactNode;
}

/** Fade + 12px rise entrance that collapses to nothing under reduced motion. */
export function Rise({ index = 0, className, children }: RiseProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Panel shell                                                         */
/* ------------------------------------------------------------------ */

export interface PanelProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  /** Right-aligned header slot: a "view all" link, a count, a legend. */
  actions?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

/** Card shell every dashboard section renders into. */
export function Panel({
  title,
  description,
  icon,
  actions,
  className,
  bodyClassName,
  children,
}: PanelProps) {
  return (
    <Card className={cn('flex h-full flex-col overflow-hidden', className)}>
      <CardHeader className="flex-row items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {icon && (
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand [&_svg]:h-[1.05rem] [&_svg]:w-[1.05rem]"
            >
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <CardTitle className="truncate">{title}</CardTitle>
            {description && (
              <p className="mt-0.5 truncate text-xs text-muted">{description}</p>
            )}
          </div>
        </div>

        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </CardHeader>

      <CardBody className={cn('flex flex-1 flex-col', bodyClassName)}>{children}</CardBody>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Chart states                                                        */
/* ------------------------------------------------------------------ */

export interface ChartEmptyProps {
  height: number;
  title: string;
  description?: string;
  icon?: ReactNode;
}

/** Empty state sized to the plot it replaces, so the card never jumps. */
export function ChartEmpty({ height, title, description, icon }: ChartEmptyProps) {
  return (
    <div style={{ height }} className="flex w-full">
      <EmptyState
        icon={icon}
        title={title}
        description={description}
        className="w-full justify-center border-none bg-surface-2/40 px-4 py-0"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tooltip                                                             */
/* ------------------------------------------------------------------ */

export interface TooltipCardProps {
  children: ReactNode;
}

/** Surface card used as the body of every custom Recharts tooltip. */
export function TooltipCard({ children }: TooltipCardProps) {
  return (
    <Card className="pointer-events-none min-w-[10rem] rounded-xl px-3 py-2.5 shadow-lift">
      {children}
    </Card>
  );
}

export interface TooltipRowProps {
  color: string;
  label: string;
  value: string;
}

/** One "swatch - label - value" line inside a tooltip card. */
export function TooltipRow({ color, label, value }: TooltipRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="flex items-center gap-2 text-xs text-muted">
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />
        {label}
      </span>
      <span className="text-xs font-semibold text-text">{value}</span>
    </div>
  );
}

/**
 * Shape Recharts injects into a custom axis-tick element. Every field is
 * optional because Recharts clones the element and fills these in itself.
 */
export interface AxisTickProps {
  x?: number;
  y?: number;
  payload?: { value?: string | number };
}
