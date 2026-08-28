import { Skeleton } from '@/components/ui';
import { cn } from '@/lib/utils';

export interface TableSkeletonProps {
  /** How many placeholder rows to draw. */
  rows?: number;
  /** How many columns the real table has. */
  columns?: number;
  /** Draw a square media placeholder in the first cell. */
  withThumbnail?: boolean;
  /** Rows shown in each stacked mobile card. */
  mobileRows?: number;
  className?: string;
}

/**
 * Loading placeholder shaped like the admin tables: a bordered desktop grid
 * from `md` up, stacked cards below it.
 */
export function TableSkeleton({
  rows = 6,
  columns = 5,
  withThumbnail = false,
  mobileRows = 3,
  className,
}: TableSkeletonProps) {
  const cols = Math.max(1, columns);

  return (
    <div className={className} aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading results</span>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-soft md:block">
        <div className="flex items-center gap-4 border-b border-border bg-surface-2/60 px-4 py-3.5">
          {Array.from({ length: cols }).map((_, index) => (
            <Skeleton
              key={index}
              className={cn('h-3', index === 0 ? 'w-40 flex-1' : 'w-20')}
            />
          ))}
        </div>

        <div className="divide-y divide-border">
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <div key={rowIndex} className="flex items-center gap-4 px-4 py-3.5">
              {Array.from({ length: cols }).map((_, colIndex) =>
                colIndex === 0 ? (
                  <div key={colIndex} className="flex flex-1 items-center gap-3">
                    {withThumbnail && <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />}
                    <div className="w-full space-y-2">
                      <Skeleton className="h-3.5 w-1/2" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  </div>
                ) : (
                  <Skeleton key={colIndex} className="h-3.5 w-20" />
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      <ul className="space-y-3 md:hidden">
        {Array.from({ length: Math.min(rows, 4) }).map((_, index) => (
          <li key={index} className="rounded-2xl border border-border bg-surface p-4 shadow-soft">
            <div className="flex items-center gap-3">
              {withThumbnail && <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />}
              <div className="w-full space-y-2">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
            <div className="mt-4 space-y-2.5 border-t border-border pt-3">
              {Array.from({ length: mobileRows }).map((_, rowIndex) => (
                <div key={rowIndex} className="flex items-center justify-between gap-3">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TableSkeleton;
