import { Skeleton, SkeletonText } from '@/components/ui';

/** Mirrors the real product detail layout so the page never jumps on load. */
export function ProductDetailSkeleton() {
  return (
    <div className="container-page py-6 sm:py-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading product</span>

      {/* Breadcrumbs */}
      <div aria-hidden="true" className="mb-6 flex items-center gap-2">
        <Skeleton className="h-3.5 w-12" />
        <Skeleton className="h-3.5 w-3" />
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3.5 w-3" />
        <Skeleton className="h-3.5 w-40" />
      </div>

      <div aria-hidden="true" className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Gallery */}
        <div className="flex flex-col-reverse gap-4 lg:flex-row lg:gap-5">
          <div className="flex shrink-0 gap-3 lg:flex-col">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-16 shrink-0 sm:h-[4.5rem] sm:w-[4.5rem]" />
            ))}
          </div>
          <Skeleton className="aspect-square w-full flex-1 rounded-3xl" />
        </div>

        {/* Info */}
        <div className="flex flex-col gap-5">
          <div className="space-y-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-4/5" />
            <Skeleton className="h-8 w-3/5 lg:hidden" />
            <Skeleton className="h-4 w-44" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-3.5 w-40" />
          </div>

          <SkeletonText lines={3} />

          <Skeleton className="h-4 w-32" />

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-11 w-32 rounded-xl" />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Skeleton className="h-[3.25rem] flex-1 rounded-xl" />
              <Skeleton className="h-[3.25rem] w-full rounded-xl sm:w-36" />
            </div>
            <Skeleton className="h-[3.25rem] w-full rounded-xl" />
          </div>

          <div className="space-y-3 rounded-2xl border border-border p-4">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-3.5 w-1/2" />
          </div>

          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-6 w-20 rounded-full" />
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div aria-hidden="true" className="mt-14 flex flex-col gap-6">
        <Skeleton className="h-12 w-full max-w-md rounded-2xl" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-3">
            <Skeleton className="h-5 w-48" />
            <SkeletonText lines={6} />
          </div>
          <div className="space-y-3 rounded-2xl border border-border p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-4 w-full" />
            ))}
          </div>
        </div>
      </div>

      {/* Related rail */}
      <div aria-hidden="true" className="mt-16 space-y-6">
        <Skeleton className="h-7 w-64" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="w-[15rem] shrink-0 space-y-3 sm:w-[16.5rem] lg:w-[17.5rem]">
              <Skeleton className="aspect-square w-full rounded-2xl" />
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3.5 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProductDetailSkeleton;
