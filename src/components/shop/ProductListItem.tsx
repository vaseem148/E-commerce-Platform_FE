import { useCallback, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, PriceTag, Rating } from '@/components/ui';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { useAddToCart } from '@/hooks/useCart';
import { useToggleWishlist, useWishlistIds } from '@/hooks/useWishlist';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';

export interface ProductListItemProps {
  product: Product;
  index?: number;
  className?: string;
}

const LOW_STOCK_BADGE_AT = 5;

function discountPercent(product: Product): number {
  if (product.discount_percent > 0) return Math.round(product.discount_percent);
  const compare = product.compare_at_price;
  if (typeof compare !== 'number' || compare <= product.price) return 0;
  return Math.round(((compare - product.price) / compare) * 100);
}

/** The wide row used by the catalog's list view. */
export function ProductListItem({ product, index = 0, className }: ProductListItemProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const wishlistIds = useWishlistIds();
  const toggleWishlist = useToggleWishlist();
  const addToCart = useAddToCart();

  const isWishlisted = wishlistIds.has(product.id);
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= LOW_STOCK_BADGE_AT;
  const percentOff = discountPercent(product);

  const requireAuth = useCallback(
    (message: string) => {
      toast.error(message);
      const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
      navigate(`/login?redirect=${redirect}`);
    },
    [location.pathname, location.search, navigate],
  );

  const handleWishlist = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isAuthenticated) {
      requireAuth('Sign in to save items to your wishlist.');
      return;
    }
    toggleWishlist.mutate({ productId: product.id, isWishlisted, name: product.name });
  };

  const handleAddToCart = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (outOfStock) return;
    if (!isAuthenticated) {
      requireAuth('Sign in to start a cart.');
      return;
    }
    addToCart.mutate({ product_id: product.id, quantity: 1, name: product.name });
  };

  const delay = reducedMotion ? 0 : Math.min(index, 11) * 0.05;

  const priceNode = (
    <PriceTag price={product.price} compareAt={product.compare_at_price} size="md" />
  );

  const actionsNode = (
    <div className="relative z-20 flex flex-wrap items-center gap-2">
      <Button
        size="sm"
        disabled={outOfStock}
        loading={addToCart.isPending}
        onClick={handleAddToCart}
        leftIcon={<ShoppingCart className="h-4 w-4" />}
        aria-label={outOfStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
      >
        {outOfStock ? 'Out of stock' : 'Add to cart'}
      </Button>

      <Button
        size="sm"
        variant="outline"
        onClick={handleWishlist}
        loading={toggleWishlist.isPending}
        aria-pressed={isWishlisted}
        aria-label={
          isWishlisted
            ? `Remove ${product.name} from wishlist`
            : `Save ${product.name} to wishlist`
        }
        leftIcon={
          <Heart className={cn('h-4 w-4', isWishlisted && 'fill-current text-danger')} />
        }
        className={cn(isWishlisted && 'border-danger/40 text-danger')}
      >
        {isWishlisted ? 'Saved' : 'Save'}
      </Button>
    </div>
  );

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      <article
        className={cn(
          'group relative flex gap-4 rounded-2xl border border-border bg-surface p-3 shadow-soft',
          'transition-all duration-300 ease-spring hover:border-brand/30 hover:shadow-lift',
          'focus-within:border-brand/40 sm:gap-5 sm:p-4',
        )}
      >
        {/* ---------------- media ---------------- */}
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-surface-2 sm:h-40 sm:w-40">
          <ImageWithFallback
            src={product.images[0]}
            alt={product.name}
            wrapperClassName="absolute inset-0 h-full w-full"
            className={cn(
              'transition-transform duration-500 ease-spring',
              !outOfStock && 'group-hover:scale-105',
            )}
          />

          {percentOff > 0 && (
            <div className="pointer-events-none absolute left-2 top-2 z-20">
              <Badge variant="danger">{percentOff}% off</Badge>
            </div>
          )}

          {outOfStock && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-bg/65 backdrop-blur-[2px]">
              <span className="rounded-full bg-surface px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-wide text-muted ring-1 ring-inset ring-border">
                Sold out
              </span>
            </div>
          )}
        </div>

        {/* ---------------- body ---------------- */}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted">
              {product.brand}
            </p>
            <span aria-hidden="true" className="text-muted/50">
              &middot;
            </span>
            <p className="text-[0.6875rem] font-medium text-muted">{product.category.name}</p>
          </div>

          <h3 className="font-display text-sm font-semibold leading-snug text-text sm:text-base">
            <Link
              to={`/product/${product.slug}`}
              className={cn(
                'line-clamp-2-safe rounded transition-colors',
                "after:absolute after:inset-0 after:z-10 after:content-['']",
                'hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                'focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
              )}
            >
              {product.name}
            </Link>
          </h3>

          <Rating value={product.rating} count={product.review_count} size="sm" />

          <p className="line-clamp-2-safe hidden text-sm leading-relaxed text-muted sm:block">
            {product.description}
          </p>

          <p
            className={cn(
              'text-xs font-semibold',
              outOfStock ? 'text-danger' : lowStock ? 'text-warning' : 'text-success',
            )}
          >
            {outOfStock
              ? 'Out of stock'
              : lowStock
                ? `Only ${product.stock} left in stock`
                : 'In stock'}
          </p>

          {/* price + actions inline until the side rail appears */}
          <div className="mt-2 flex flex-col gap-3 lg:hidden">
            {priceNode}
            {actionsNode}
          </div>
        </div>

        {/* ---------------- side rail ---------------- */}
        <div className="hidden w-44 shrink-0 flex-col justify-center gap-3 border-l border-border pl-5 lg:flex">
          {priceNode}
          {actionsNode}
        </div>
      </article>
    </motion.div>
  );
}

export default ProductListItem;
