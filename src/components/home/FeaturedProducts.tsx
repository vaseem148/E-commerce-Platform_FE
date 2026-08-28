import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Button, EmptyState, Skeleton } from '@/components/ui';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ErrorState } from '@/components/common/ErrorState';
import { ProductCard } from '@/components/product/ProductCard';
import { useFeaturedProducts } from '@/hooks/useProducts';

const FEATURED_COUNT = 8;
const GRID = 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-3.5 w-2/5" />
        <Skeleton className="mt-auto h-5 w-1/3" />
      </div>
    </div>
  );
}

/** The eight editor-picked products, straight from /products/featured. */
export function FeaturedProducts() {
  const { data, isLoading, isError, error, refetch } = useFeaturedProducts(FEATURED_COUNT);
  const products = (data ?? []).slice(0, FEATURED_COUNT);

  return (
    <section aria-label="Featured products" className="border-y border-border bg-surface/40">
      <div className="container-page section-y">
        <SectionHeading
          eyebrow="Featured"
          title="This week's edit"
          description="Eight things our buyers keep reaching for. Restocked every Monday."
          linkTo="/shop?featured=true"
          linkLabel="View all"
        />

        {isLoading ? (
          <div className={GRID}>
            {Array.from({ length: FEATURED_COUNT }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="We could not load this week's edit"
            error={error}
            onRetry={() => {
              void refetch();
            }}
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon={<Sparkles />}
            title="Nothing featured right now"
            description="Our buyers are picking the next edit. The full catalogue is open in the meantime."
            action={
              <Link to="/shop">
                <Button>Browse everything</Button>
              </Link>
            }
          />
        ) : (
          <div className={GRID}>
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedProducts;
