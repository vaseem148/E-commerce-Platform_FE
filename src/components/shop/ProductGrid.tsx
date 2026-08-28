import { ProductCard } from '@/components/product/ProductCard';
import { ProductListItem } from '@/components/shop/ProductListItem';
import {
  ProductCardSkeleton,
  ProductListItemSkeleton,
} from '@/components/shop/ProductCardSkeleton';
import type { ShopView } from '@/components/shop/ShopFilters';
import { PAGE_SIZE } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';

/** Single source of truth for the responsive column counts. */
export const PRODUCT_GRID_CLASSES =
  'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

export const PRODUCT_LIST_CLASSES = 'flex flex-col gap-4';

export interface ProductGridProps {
  products: Product[];
  view?: ShopView;
  /** Dim the results while a background refetch is in flight. */
  busy?: boolean;
  className?: string;
}

export function ProductGrid({
  products,
  view = 'grid',
  busy = false,
  className,
}: ProductGridProps) {
  const isList = view === 'list';

  return (
    <div
      aria-busy={busy || undefined}
      className={cn(
        isList ? PRODUCT_LIST_CLASSES : PRODUCT_GRID_CLASSES,
        'transition-opacity duration-200',
        busy && 'opacity-60',
        className,
      )}
    >
      {products.map((product, index) =>
        isList ? (
          <ProductListItem key={product.id} product={product} index={index} />
        ) : (
          <ProductCard key={product.id} product={product} index={index} />
        ),
      )}
    </div>
  );
}

export interface ProductGridSkeletonProps {
  count?: number;
  view?: ShopView;
  className?: string;
  label?: string;
}

/** Loading placeholder that mirrors ProductGrid's own layout. */
export function ProductGridSkeleton({
  count = PAGE_SIZE,
  view = 'grid',
  className,
  label = 'Loading products',
}: ProductGridSkeletonProps) {
  const isList = view === 'list';

  return (
    <div role="status" aria-live="polite" aria-label={label} className={className}>
      <div className={isList ? PRODUCT_LIST_CLASSES : PRODUCT_GRID_CLASSES}>
        {Array.from({ length: count }).map((_, index) =>
          isList ? (
            <ProductListItemSkeleton key={index} />
          ) : (
            <ProductCardSkeleton key={index} />
          ),
        )}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export default ProductGrid;
