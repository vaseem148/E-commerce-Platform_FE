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

export interface ProductCardProps {
  product: Product;
  className?: string;
  /** Position in the grid - drives the entrance stagger. */
  index?: number;
}

/** Stock at or below this shows the "Only N left" badge. */
const LOW_STOCK_BADGE_AT = 5;

function discountPercent(product: Product): number {
  if (product.discount_percent > 0) return Math.round(product.discount_percent);
  const compare = product.compare_at_price;
  if (typeof compare !== 'number' || compare <= product.price) return 0;
  return Math.round(((compare - product.price) / compare) * 100);
}

/**
 * The catalog tile shared by Shop, Home, wishlist and related-product rails.
 *
 * The whole card is a link (a stretched pseudo-element on the product name),
 * so the wishlist and add-to-cart controls stay real buttons rather than
 * interactive elements nested inside an anchor.
 */
export function ProductCard({ product, className, index = 0 }: ProductCardProps) {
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

  const primaryImage = product.images[0];
  const hoverImage = product.images[1];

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

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn('h-full', className)}
    >
      <article
        className={cn(
          'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border',
          'bg-surface shadow-soft transition-all duration-300 ease-spring',
          'hover:-translate-y-1 hover:border-brand/30 hover:shadow-lift',
          'focus-within:border-brand/40',
        )}
      >
        {/* ---------------- media ---------------- */}
        <div className="relative aspect-square w-full overflow-hidden bg-surface-2">
          <ImageWithFallback
            src={primaryImage}
            alt={product.name}
            wrapperClassName={cn(
              'absolute inset-0 h-full w-full transition-opacity duration-500',
              hoverImage && 'group-hover:opacity-0',
            )}
            className={cn(
              'transition-transform duration-500 ease-spring',
              !outOfStock && 'group-hover:scale-105',
            )}
          />

          {hoverImage && (
            <ImageWithFallback
              src={hoverImage}
              alt=""
              aria-hidden="true"
              wrapperClassName="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              className={cn(
                'transition-transform duration-500 ease-spring',
                !outOfStock && 'group-hover:scale-105',
              )}
            />
          )}

          {/* badges */}
          <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-col items-start gap-1.5">
            {percentOff > 0 && <Badge variant="danger">{percentOff}% off</Badge>}
            {lowStock && <Badge variant="warning">Only {product.stock} left</Badge>}
            {product.is_featured && percentOff === 0 && <Badge variant="brand">Featured</Badge>}
          </div>

          {/* wishlist */}
          <button
            type="button"
            onClick={handleWishlist}
            disabled={toggleWishlist.isPending}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            aria-pressed={isWishlisted}
            className={cn(
              'absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full',
              'border border-border bg-surface/85 backdrop-blur transition-all duration-200 ease-spring',
              'hover:scale-105 hover:border-danger/40 active:scale-95',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
              'focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
              'disabled:pointer-events-none disabled:opacity-60',
              isWishlisted ? 'text-danger' : 'text-muted hover:text-danger',
            )}
          >
            <Heart className={cn('h-4 w-4', isWishlisted && 'fill-current')} />
          </button>

          {/* out of stock */}
          {outOfStock && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-bg/65 backdrop-blur-[2px]">
              <span className="rounded-full bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted shadow-soft ring-1 ring-inset ring-border">
                Out of stock
              </span>
            </div>
          )}

          {/* add to cart - always visible on mobile, revealed on hover/focus above md */}
          <div
            className={cn(
              'absolute inset-x-3 bottom-3 z-20 transition-all duration-300 ease-spring',
              'md:translate-y-3 md:opacity-0',
              'md:group-hover:translate-y-0 md:group-hover:opacity-100',
              'md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100',
            )}
          >
            <Button
              size="sm"
              fullWidth
              disabled={outOfStock}
              loading={addToCart.isPending}
              onClick={handleAddToCart}
              leftIcon={<ShoppingCart className="h-4 w-4" />}
              aria-label={
                outOfStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`
              }
              className="shadow-lift"
            >
              {outOfStock ? 'Out of stock' : 'Add to cart'}
            </Button>
          </div>
        </div>

        {/* ---------------- body ---------------- */}
        <div className="flex flex-1 flex-col gap-2 p-4">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted">
            {product.brand}
          </p>

          <h3 className="font-display text-sm font-semibold leading-snug text-text">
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

          <div className="mt-auto pt-1">
            <PriceTag
              price={product.price}
              compareAt={product.compare_at_price}
              size="md"
              hideDiscount
            />
          </div>
        </div>
      </article>
    </motion.div>
  );
}

export default ProductCard;
