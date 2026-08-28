import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface StickyFormBarProps {
  /** Status text on the left, e.g. unsaved-changes hints or validation counts. */
  status?: ReactNode;
  /** The action buttons. */
  children: ReactNode;
  className?: string;
}

/**
 * Save bar pinned to the bottom of the viewport so the primary action stays
 * reachable however long the form gets.
 */
export function StickyFormBar({ status, children, className }: StickyFormBarProps) {
  return (
    <div
      className={cn(
        'sticky bottom-0 z-20 -mx-4 mt-8 border-t border-border bg-surface/85 px-4 py-3.5 backdrop-blur-xl sm:-mx-6 sm:px-6',
        className,
      )}
    >
      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        {status ? (
          <div className="min-w-0 text-sm text-muted">{status}</div>
        ) : (
          <span aria-hidden="true" />
        )}
        <div className="flex items-center justify-end gap-3">{children}</div>
      </div>
    </div>
  );
}

export default StickyFormBar;
