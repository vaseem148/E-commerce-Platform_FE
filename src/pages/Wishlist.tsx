import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowRight, Heart, HeartOff, ShoppingBag, ShoppingCart } from 'lucide-react';
import { Badge, Button, EmptyState, IconButton, PriceTag, Rating, Skeleton } from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { cartKeys } from '@/hooks/useCart';
import { useToggleWishlist, useWishlist, wishlistKeys } from '@/hooks/useWishlist';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { api, getErrorMessage } from '@/lib/api';
import { LOW_STOCK_THRESHOLD } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';

/* ------------------------------------------------------------------ */
/* Move to cart                                                        */
/* ------------------------------------------------------------------ */

interface MoveAllResult {
  moved: number;
  failed: number;
}

/** Add to the cart, then drop from the wishlist - one toast, two writes. */
function useMoveToCart() {
  const queryClient = useQueryClient();

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: cartKeys.all });
    void queryClient.invalidateQueries({ queryKey: wishlistKeys.all });
  };

  const moveOne = useMutation<Product, unknown, Product>({
    mutationFn: async (product) => {
      await api.post('/cart/items', { product_id: product.id, quantity: 1 });
      await api.delete(`/wishlist/${product.id}`);
      return product;
    },
    onSuccess: (product) => {
      refresh();
      toast.success(`${product.name} moved to cart`);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const moveAll = useMutation<MoveAllResult, unknown, Product[]>({
    mutationFn: async (products) => {
      let moved = 0;
      let failed = 0;

      for (const product of products) {
        try {
          await api.post('/cart/items', { product_id: product.id, quantity: 1 });
          await api.delete(`/wishlist/${product.id}`);
          moved += 1;
        } catch {
          failed += 1;
        }
      }

      return { moved, failed };
    },
    onSuccess: ({ moved, failed }) => {
      refresh();
      if (moved > 0) {
        toast.success(moved === 1 ? '1 item moved to cart' : `${moved} items moved to cart`);
      }
      if (failed > 0) {
        toast.error(
          failed === 1
            ? '1 item could not be moved. It may be out of stock.'
            : `${failed} items could not be moved. They may be out of stock.`,
        );
      }
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return { moveOne, moveAll };
}

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

interface WishlistCardProps {
  product: Product;
  index: number;
  moving: boolean;
  removing: boolean;
  onMove: () => void;
  onRemove: () => void;
}

function WishlistCard({
  product,
  index,
  moving,
  removing,
  onMove,
  onRemove,
}: WishlistCardProps) {
  const reduceMotion = useReducedMotion();
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= LOW_STOCK_THRESHOLD;

  return (
    <motion.li
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.3,
        delay: reduceMotion ? 0 : Math.min(index, 8) * 0.05,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-soft',
        'transition-all duration-300 ease-spring hover:-translate-y-1 hover:border-brand/30 hover:shadow-lift',
        (moving || removing) && 'pointer-events-none opacity-60',
      )}
    >
      <div className="relative">
        <Link
          to={`/product/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
        >
          <ImageWithFallback
            src={product.images[0]}
            alt={product.name}
            wrapperClassName="aspect-square w-full"
            className="transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute right-3 top-3">
          <IconButton
            label={`Remove ${product.name} from wishlist`}
            size="sm"
            disabled={removing || moving}
            onClick={onRemove}
            className="bg-surface/90 text-danger shadow-soft backdrop-blur hover:bg-surface hover:text-danger"
          >
            <HeartOff />
          </IconButton>
        </div>

        {(outOfStock || lowStock) && (
          <div className="absolute left-3 top-3">
            {outOfStock ? (
              <Badge variant="danger">Out of stock</Badge>
            ) : (
              <Badge variant="warning">Only {product.stock} left</Badge>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{product.brand}</p>

        <Link
          to={`/product/${product.slug}`}
          className="line-clamp-2-safe rounded text-sm font-medium text-text transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {product.name}
        </Link>

        <Rating value={product.rating} count={product.review_count} size="sm" />

        <PriceTag price={product.price} compareAt={product.compare_at_price} size="sm" />

        <Button
          fullWidth
          size="sm"
          className="mt-auto"
          loading={moving}
          disabled={outOfStock || removing}
          leftIcon={moving ? undefined : <ShoppingCart className="h-4 w-4" />}
          onClick={onMove}
        >
          {outOfStock ? 'Out of stock' : 'Move to cart'}
        </Button>
      </div>
    </motion.li>
  );
}

function WishlistSkeleton() {
  return (
    <ul
      aria-hidden="true"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <li
          key={index}
          className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft"
        >
          <Skeleton className="aspect-square w-full rounded-none" />
          <div className="space-y-2.5 p-4">
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-9 w-full rounded-xl" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function Wishlist() {
  useDocumentTitle('Your wishlist');
  const { data, isLoading, isError, error, refetch } = useWishlist();
  const toggleWishlist = useToggleWishlist();
  const { moveOne, moveAll } = useMoveToCart();

  const products = data ?? [];
  const inStock = products.filter((product) => product.stock > 0);
  const busy = moveAll.isPending;

  return (
    <div className="container-page py-8 md:py-12">
      <PageHeader
        title="Your wishlist"
        description={
          products.length > 0
            ? `${products.length} saved ${products.length === 1 ? 'item' : 'items'}. Move them to your cart whenever you are ready.`
            : 'Save the things you love and come back to them later.'
        }
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]}
        actions={
          products.length > 0 ? (
            <>
              <Link to="/shop">
                <Button variant="outline">Keep browsing</Button>
              </Link>
              {inStock.length > 0 && (
                <Button
                  loading={moveAll.isPending}
                  disabled={moveOne.isPending}
                  leftIcon={moveAll.isPending ? undefined : <ShoppingBag className="h-4 w-4" />}
                  onClick={() => moveAll.mutate(inStock)}
                >
                  Move all to cart
                </Button>
              )}
            </>
          ) : undefined
        }
      >
        {products.length > inStock.length && (
          <p className="rounded-xl border border-warning/25 bg-warning/8 px-3.5 py-2.5 text-sm text-muted">
            {products.length - inStock.length === 1
              ? '1 saved item is out of stock and will stay on your wishlist.'
              : `${products.length - inStock.length} saved items are out of stock and will stay on your wishlist.`}
          </p>
        )}
      </PageHeader>

      {isError ? (
        <ErrorState
          title="We could not load your wishlist"
          error={error}
          onRetry={() => void refetch()}
        />
      ) : isLoading ? (
        <WishlistSkeleton />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Heart />}
          title="Your wishlist is empty"
          description="Tap the heart on any product to save it here. Your list stays with your account."
          action={
            <Link to="/shop">
              <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Browse products</Button>
            </Link>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence initial={false} mode="popLayout">
            {products.map((product, index) => (
              <WishlistCard
                key={product.id}
                product={product}
                index={index}
                moving={busy || (moveOne.isPending && moveOne.variables?.id === product.id)}
                removing={
                  toggleWishlist.isPending && toggleWishlist.variables?.productId === product.id
                }
                onMove={() => moveOne.mutate(product)}
                onRemove={() =>
                  toggleWishlist.mutate({
                    productId: product.id,
                    isWishlisted: true,
                    name: product.name,
                  })
                }
              />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

export default Wishlist;
