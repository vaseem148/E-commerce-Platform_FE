import { useId, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface TooltipProps {
  content: string;
  children: ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

type Side = NonNullable<TooltipProps['side']>;

/**
 * Positioning lives on a static wrapper so framer-motion's inline transform
 * (used for the enter/exit animation) never fights Tailwind's translate utilities.
 */
const positions: Record<Side, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 pb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 pt-2',
  left: 'right-full top-1/2 -translate-y-1/2 pr-2',
  right: 'left-full top-1/2 -translate-y-1/2 pl-2',
};

/** Hover/focus tooltip. Wraps its child in an inline-flex trigger. */
export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? tooltipId : undefined} className="inline-flex">
        {children}
      </span>

      <AnimatePresence>
        {open && (
          <span
            className={cn(
              'pointer-events-none absolute z-50 w-max max-w-xs',
              positions[side],
            )}
          >
            <motion.span
              id={tooltipId}
              role="tooltip"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.14, ease: 'easeOut' }}
              className="block rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium leading-snug text-text shadow-lift"
            >
              {content}
            </motion.span>
          </span>
        )}
      </AnimatePresence>
    </span>
  );
}

export default Tooltip;
