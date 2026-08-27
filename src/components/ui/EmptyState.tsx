import type { ReactNode } from 'react';
import { PackageOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-border',
        'bg-surface/60 px-6 py-14 text-center',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand [&_svg]:h-7 [&_svg]:w-7"
      >
        {icon ?? <PackageOpen />}
      </div>

      <h3 className="font-display text-lg font-semibold text-text">{title}</h3>

      {description && (
        <p className="mt-1.5 max-w-sm text-pretty text-sm leading-relaxed text-muted">
          {description}
        </p>
      )}

      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

export default EmptyState;
