import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { Badge, IconButton, PriceTag, QuantityStepper } from '@/components/ui';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { formatPrice } from '@/lib/format';
import { LOW_STOCK_THRESHOLD } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { CartItem } from '@/types';

export interface CartLineItemProps {
  item: CartItem;
  /** Position in the list, used for the entrance stagger. */
  index?: number;
  disabled?: boolean;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
  className?: string;
}

/** One row of the cart: media, identity, quantity control and line total. */
export function CartLineItem({
  item,
  index = 0,
  disabled = false,
  onQuantityChange,
  onRemove,
  className,
}: CartLineItemProps) {
  const reduceMotion = useReducedMotion();
  const { product } = item;
  const productPath = `/product/${product.slug}`;
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= LOW_STOCK_THRESHOLD;
  const overStocked = item.quantity > product.stock;

  return (
    <motion.li
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -16, height: 0, marginTop: 0 }}
      transition={{ duration: 0.28, delay: reduceMotion ? 0 : index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'rounded-2xl border border-border bg-surface p-4 shadow-soft sm:p-5',
        disabled && 'opacity-60',
        className,
      )}
    >
      <div className="flex gap-4">
        <Link
          to={productPath}
          aria-label={`View ${product.name}`}
          className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <ImageWithFallback
            src={product.images[0]}
            alt={product.name}
            wrapperClassName="h-24 w-24 rounded-xl border border-border sm:h-28 sm:w-28"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link
                to={productPath}
                className="line-clamp-2-safe rounded font-medium text-text transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {product.name}
              </Link>
              <p className="mt-1 truncate text-xs text-muted">
                {product.brand} &middot; {product.category.name}
              </p>
            </div>

            <IconButton
              label={`Remove ${product.name} from cart`}
              size="sm"
              disabled={disabled}
              onClick={onRemove}
              className="hover:bg-danger/10 hover:text-danger"
            >
              <Trash2 />
            </IconButton>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <PriceTag price={product.price} compareAt={product.compare_at_price} size="sm" />
            {outOfStock ? (
              <Badge variant="danger">Out of stock</Badge>
            ) : lowStock ? (
              <Badge variant="warning">Only {product.stock} left</Badge>
            ) : null}
          </div>

          <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[0.6875rem] font-medium uppercase tracking-wide text-muted">
                Quantity
              </span>
              <QuantityStepper
                size="sm"
                value={item.quantity}
                min={1}
                max={Math.max(1, product.stock)}
                disabled={disabled || outOfStock}
                onChange={onQuantityChange}
              />
            </div>

            <div className="text-right">
              <span className="block text-[0.6875rem] font-medium uppercase tracking-wide text-muted">
                Line total
              </span>
              <span className="font-display text-lg font-bold tabular-nums text-text">
                {formatPrice(item.line_total)}
              </span>
            </div>
          </div>

          {(outOfStock || overStocked) && (
            <p className="mt-1 flex items-start gap-1.5 rounded-lg bg-danger/8 px-2.5 py-1.5 text-xs text-danger">
              <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {outOfStock
                ? 'This item just sold out. Remove it to continue to checkout.'
                : `Only ${product.stock} in stock - reduce the quantity to continue.`}
            </p>
          )}
        </div>
      </div>
    </motion.li>
  );
}

export default CartLineItem;
