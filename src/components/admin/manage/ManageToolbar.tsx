import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ManageToolbarProps {
  /** The search field. */
  search: ReactNode;
  /** Filter controls, laid out beside the search box on wide screens. */
  filters?: ReactNode;
  /** Right-aligned actions such as "Reset". */
  actions?: ReactNode;
  className?: string;
}

/** The filter bar sitting above every admin table. */
export function ManageToolbar({ search, filters, actions, className }: ManageToolbarProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-surface p-4 shadow-soft',
        className,
      )}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="w-full lg:max-w-sm">{search}</div>

        {filters && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-1 lg:items-end">
            {filters}
          </div>
        )}

        {actions && <div className="flex flex-wrap items-center gap-2 lg:ml-auto">{actions}</div>}
      </div>
    </div>
  );
}

export default ManageToolbar;
