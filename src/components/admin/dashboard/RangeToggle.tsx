import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';

export interface RangeToggleProps {
  value: number;
  options: readonly number[];
  onChange: (days: number) => void;
  /** Dimmed while a refetch for a new window is still in flight. */
  busy?: boolean;
  className?: string;
}

/**
 * Segmented 7 / 30 / 90 day control. It scopes every chart on the page, so it
 * lives in the filter row above them rather than inside any one card.
 */
export function RangeToggle({ value, options, onChange, busy = false, className }: RangeToggleProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      role="group"
      aria-label="Reporting window"
      aria-busy={busy || undefined}
      className={cn(
        'inline-flex items-center gap-1 rounded-2xl border border-border bg-surface-2 p-1',
        className,
      )}
    >
      {options.map((option) => {
        const active = option === value;

        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option)}
            className={cn(
              'relative inline-flex h-9 items-center rounded-xl px-3.5 text-sm font-medium',
              'transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2',
              'focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
              active ? 'text-text' : 'text-muted hover:text-text',
            )}
          >
            {active &&
              (reducedMotion ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl border border-border bg-surface shadow-soft"
                />
              ) : (
                <motion.span
                  aria-hidden="true"
                  layoutId="admin-range-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl border border-border bg-surface shadow-soft"
                />
              ))}

            <span className="relative z-10 whitespace-nowrap">
              {option}
              <span className="hidden sm:inline"> days</span>
              <span className="sm:hidden">d</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default RangeToggle;
