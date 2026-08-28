import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from '@/components/ui';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ProductCard } from '@/components/product/ProductCard';
import type { Product } from '@/types';

export interface RelatedProductsProps {
  products: Product[];
  /** Deep link for the "View all" affordance, usually the product's category. */
  categorySlug?: string;
  className?: string;
}

/** Horizontally scrollable "You may also like" rail. */
export function RelatedProducts({ products, categorySlug, className }: RelatedProductsProps) {
  const railRef = useRef<HTMLUListElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const syncArrows = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const maxScroll = rail.scrollWidth - rail.clientWidth;
    setCanScrollLeft(rail.scrollLeft > 8);
    setCanScrollRight(rail.scrollLeft < maxScroll - 8);
  }, []);

  useEffect(() => {
    syncArrows();
    const rail = railRef.current;
    if (!rail) return;
    window.addEventListener('resize', syncArrows);
    return () => window.removeEventListener('resize', syncArrows);
  }, [syncArrows, products]);

  const scrollBy = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * Math.round(rail.clientWidth * 0.8), behavior: 'smooth' });
  };

  if (products.length === 0) return null;

  return (
    <section aria-label="You may also like" className={cn('min-w-0', className)}>
      <SectionHeading
        eyebrow="Keep browsing"
        title="You may also like"
        description="Hand-picked pieces from the same shelf."
        linkTo={categorySlug ? `/shop/${categorySlug}` : '/shop'}
        linkLabel="View all"
        className="mb-6"
        actions={
          <div className="hidden items-center gap-2 sm:flex">
            <IconButton
              label="Scroll related products left"
              variant="outline"
              size="sm"
              disabled={!canScrollLeft}
              onClick={() => scrollBy(-1)}
            >
              <ChevronLeft />
            </IconButton>
            <IconButton
              label="Scroll related products right"
              variant="outline"
              size="sm"
              disabled={!canScrollRight}
              onClick={() => scrollBy(1)}
            >
              <ChevronRight />
            </IconButton>
          </div>
        }
      />

      <ul
        ref={railRef}
        onScroll={syncArrows}
        className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2"
      >
        {products.map((product, index) => (
          <li
            key={product.id}
            className="w-[15rem] shrink-0 snap-start sm:w-[16.5rem] lg:w-[17.5rem]"
          >
            <ProductCard product={product} index={index} className="h-full" />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default RelatedProducts;
