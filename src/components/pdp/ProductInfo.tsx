import type { RefObject } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Heart,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Truck,
  XCircle,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn, truncate } from '@/lib/utils';
import { formatDate, formatPrice } from '@/lib/format';
import { FREE_SHIPPING_THRESHOLD, LOW_STOCK_THRESHOLD } from '@/lib/constants';
import { Button, PriceTag, QuantityStepper, Rating } from '@/components/ui';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import type { ProductDetail } from '@/types';

export interface ProductInfoProps {
  product: ProductDetail;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onToggleWishlist: () => void;
  isWishlisted: boolean;
  addingToCart: boolean;
  buyingNow: boolean;
  wishlistPending: boolean;
  /** Jumps to (and opens) the reviews panel. */
  onReviewsClick: () => void;
  /** Watched by the sticky mobile bar so it only shows once these scroll away. */
  actionsRef: RefObject<HTMLDivElement>;
}

/** Delivery promise: dispatch in a day, arrives inside the usual 4-day window. */
function deliveryEstimate(): string {
  const eta = new Date();
  eta.setDate(eta.getDate() + 4);
  return formatDate(eta);
}

export function ProductInfo({
  product,
  quantity,
  onQuantityChange,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  isWishlisted,
  addingToCart,
  buyingNow,
  wishlistPending,
  onReviewsClick,
  actionsRef,
}: ProductInfoProps) {
  const reduceMotion = useReducedMotion();
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= LOW_STOCK_THRESHOLD;
  const saving =
    product.compare_at_price && product.compare_at_price > product.price
      ? product.compare_at_price - product.price
      : 0;

  const item = (delay: number) => ({
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduceMotion ? 0 : 0.4,
      delay: reduceMotion ? 0 : delay,
      ease: 'easeOut' as const,
    },
  });

  return (
    <div className="flex flex-col gap-5">
      <motion.div {...item(0)} className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
          {product.brand}
        </p>

        <h1 className="text-balance font-display text-2xl font-bold leading-tight tracking-tight text-text sm:text-3xl lg:text-4xl">
          {product.name}
        </h1>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Rating value={product.rating} size="md" showValue />
          <button
            type="button"
            onClick={onReviewsClick}
            className="rounded text-sm font-medium text-muted underline-offset-4 transition-colors hover:text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            {product.review_count === 1
              ? '1 review'
              : `${product.review_count} reviews`}
          </button>
        </div>
      </motion.div>

      <motion.div {...item(0.05)} className="flex flex-col gap-1.5">
        <PriceTag price={product.price} compareAt={product.compare_at_price} size="lg" />
        {saving > 0 && (
          <p className="text-sm font-medium text-success">
            You save {formatPrice(saving)} ({product.discount_percent}% off)
          </p>
        )}
        <p className="text-xs text-muted">Inclusive of all taxes</p>
      </motion.div>

      <motion.p {...item(0.1)} className="text-pretty text-sm leading-relaxed text-muted">
        {truncate(product.description, 220)}
      </motion.p>

      <motion.div {...item(0.15)}>
        {outOfStock ? (
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-danger">
            <XCircle className="h-4 w-4" aria-hidden="true" />
            Out of stock
          </p>
        ) : lowStock ? (
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-warning">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            Only {product.stock} left - order soon
          </p>
        ) : (
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-success">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            In stock
          </p>
        )}
      </motion.div>

      <motion.div {...item(0.2)} ref={actionsRef} className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-text">Quantity</span>
          <QuantityStepper
            value={quantity}
            onChange={onQuantityChange}
            min={1}
            max={Math.max(1, product.stock)}
            disabled={outOfStock}
          />
          {!outOfStock && (
            <span className="text-xs text-muted">{product.stock} available</span>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            className="flex-1"
            disabled={outOfStock}
            loading={addingToCart}
            onClick={onAddToCart}
            leftIcon={<ShoppingCart className="h-[1.15rem] w-[1.15rem]" />}
          >
            {outOfStock ? 'Out of stock' : 'Add to cart'}
          </Button>

          <Button
            size="lg"
            variant="outline"
            loading={wishlistPending}
            onClick={onToggleWishlist}
            aria-pressed={isWishlisted}
            className={cn('sm:w-auto', isWishlisted && 'border-danger/50 text-danger')}
            leftIcon={
              <Heart
                className={cn('h-[1.15rem] w-[1.15rem]', isWishlisted && 'fill-current')}
                aria-hidden="true"
              />
            }
          >
            {isWishlisted ? 'Saved' : 'Wishlist'}
          </Button>
        </div>

        <Button
          size="lg"
          variant="secondary"
          fullWidth
          disabled={outOfStock}
          loading={buyingNow}
          onClick={onBuyNow}
          leftIcon={<Zap className="h-[1.15rem] w-[1.15rem]" />}
        >
          Buy now
        </Button>
      </motion.div>

      <motion.ul {...item(0.25)} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface-2/60 p-4">
        <li className="flex items-start gap-3 text-sm">
          <Truck className="mt-0.5 h-[1.05rem] w-[1.05rem] shrink-0 text-brand" aria-hidden="true" />
          <span className="text-muted">
            <span className="font-medium text-text">Delivery by {deliveryEstimate()}</span> - free
            shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)}
          </span>
        </li>
        <li className="flex items-start gap-3 text-sm">
          <RotateCcw
            className="mt-0.5 h-[1.05rem] w-[1.05rem] shrink-0 text-brand"
            aria-hidden="true"
          />
          <span className="text-muted">
            <span className="font-medium text-text">7-day easy returns</span> - no questions asked
          </span>
        </li>
        <li className="flex items-start gap-3 text-sm">
          <ShieldCheck
            className="mt-0.5 h-[1.05rem] w-[1.05rem] shrink-0 text-brand"
            aria-hidden="true"
          />
          <span className="text-muted">
            <span className="font-medium text-text">1-year warranty</span> - covered by{' '}
            {product.brand}
          </span>
        </li>
      </motion.ul>

      {product.tags.length > 0 && (
        <motion.div {...item(0.3)} className="flex flex-wrap items-center gap-2">
          <span className="sr-only">Tags</span>
          {product.tags.map((tag) => (
            <Link
              key={tag}
              to={`/shop?tag=${encodeURIComponent(tag)}`}
              className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium capitalize text-muted transition-colors hover:border-brand/50 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              #{tag}
            </Link>
          ))}
        </motion.div>
      )}
    </div>
  );
}

export default ProductInfo;
