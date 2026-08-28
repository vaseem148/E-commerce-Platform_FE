import { Link } from 'react-router-dom';
import { ArrowUpRight, LayoutGrid } from 'lucide-react';
import { Button, EmptyState, Skeleton } from '@/components/ui';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { useCategories } from '@/hooks/useProducts';
import { formatNumber } from '@/lib/format';
import type { Category } from '@/types';
import { Reveal } from './motion';

const GRID = 'grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4';
const TILE_COUNT = 8;

function CategoryTile({ category, index }: { category: Category; index: number }) {
  return (
    <Reveal delay={Math.min(index, 7) * 0.05}>
      <Link
        to={`/shop/${category.slug}`}
        className="group relative block h-full overflow-hidden rounded-2xl border border-border bg-surface shadow-soft transition-all duration-300 ease-spring hover:-translate-y-1 hover:border-brand/40 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        <ImageWithFallback
          src={category.image_url}
          alt={`${category.name} category`}
          wrapperClassName="aspect-[4/5] w-full"
          className="transition-transform duration-700 ease-spring group-hover:scale-110"
        />

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-bg via-bg/85 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
          <div className="min-w-0">
            <h3 className="truncate font-display text-sm font-bold tracking-tight text-text sm:text-base">
              {category.name}
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              {formatNumber(category.product_count)}{' '}
              {category.product_count === 1 ? 'product' : 'products'}
            </p>
          </div>

          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-brand shadow-soft transition-transform duration-300 ease-spring group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

function TileSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <div className="-mt-16 relative space-y-2 p-4">
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="h-3 w-2/5" />
      </div>
    </div>
  );
}

/** The eight storefront departments, as image tiles. */
export function CategoryGrid() {
  const { data, isLoading, isError, error, refetch } = useCategories();
  const categories = (data ?? []).slice(0, TILE_COUNT);

  return (
    <section id="categories" className="container-page section-y scroll-mt-24">
      <SectionHeading
        eyebrow="Browse"
        title="Shop by category"
        description="Eight departments, each stocked with the pieces our buyers actually use."
        linkTo="/shop"
        linkLabel="All products"
      />

      {isLoading ? (
        <div className={GRID}>
          {Array.from({ length: TILE_COUNT }).map((_, index) => (
            <TileSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Categories did not load"
          error={error}
          onRetry={() => {
            void refetch();
          }}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<LayoutGrid />}
          title="No categories yet"
          description="The catalogue is still being set up. Everything we do stock is in the shop."
          action={
            <Link to="/shop">
              <Button variant="outline">Go to the shop</Button>
            </Link>
          }
        />
      ) : (
        <div className={GRID}>
          {categories.map((category, index) => (
            <CategoryTile key={category.id} category={category} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}

export default CategoryGrid;
