import { Skeleton } from '@/components/ui';
import { cn } from '@/lib/utils';

export interface ProductCardSkeletonProps {
  className?: string;
}

/** Placeholder shaped exactly like ProductCard so the grid never reflows. */
export function ProductCardSkeleton({ className }: ProductCardSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-soft',
        className,
      )}
    >
      <Skeleton className="aspect-square w-full rounded-none" />

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <Skeleton className="h-2.5 w-16" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-3/5" />

        <div className="flex items-center gap-1.5 pt-0.5">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3 w-8" />
        </div>

        <Skeleton className="mt-auto h-5 w-28" />
      </div>
    </div>
  );
}

/** Placeholder shaped like ProductListItem. */
export function ProductListItemSkeleton({ className }: ProductCardSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex gap-4 overflow-hidden rounded-2xl border border-border bg-surface p-3 shadow-soft sm:gap-5 sm:p-4',
        className,
      )}
    >
      <Skeleton className="h-28 w-28 shrink-0 rounded-xl sm:h-40 sm:w-40" />

      <div className="flex min-w-0 flex-1 flex-col gap-2.5 py-1">
        <Skeleton className="h-2.5 w-20" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="hidden h-3 w-full sm:block" />
        <Skeleton className="hidden h-3 w-4/5 sm:block" />
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="mt-auto h-6 w-32" />
      </div>

      <div className="hidden w-40 shrink-0 flex-col justify-center gap-3 border-l border-border pl-5 lg:flex">
        <Skeleton className="h-9 w-full rounded-xl" />
        <Skeleton className="h-9 w-full rounded-xl" />
      </div>
    </div>
  );
}

export default ProductCardSkeleton;
