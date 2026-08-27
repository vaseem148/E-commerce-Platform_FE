import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Trash2, ArrowRight, Tag, Truck } from 'lucide-react';
import {
  Button,
  Drawer,
  EmptyState,
  IconButton,
  QuantityStepper,
  Skeleton,
} from '@/components/ui';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { useCart, useRemoveCartItem, useUpdateCartItem } from '@/hooks/useCart';
import { useUIStore } from '@/store/ui';
import { useAuthStore } from '@/store/auth';
import { formatPrice } from '@/lib/format';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import { clamp } from '@/lib/utils';

function CartSkeleton() {
  return (
    <ul className="divide-y divide-border" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <li key={index} className="flex gap-4 px-5 py-4">
          <Skeleton className="h-20 w-20 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-9 w-28 rounded-xl" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CartDrawer() {
  const cartOpen = useUIStore((state) => state.cartOpen);
  const setCartOpen = useUIStore((state) => state.setCartOpen);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const { data: cart, isLoading, isError, error, refetch } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  const close = () => setCartOpen(false);

  const items = cart?.items ?? [];
  const payable = (cart?.subtotal ?? 0) - (cart?.discount ?? 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - payable);
  const shippingProgress = clamp((payable / FREE_SHIPPING_THRESHOLD) * 100, 0, 100);

  const renderBody = () => {
    if (!isAuthenticated) {
      return (
        <div className="p-5">
          <EmptyState
            icon={<ShoppingBag />}
            title="Your cart is waiting"
            description="Sign in to see the items you have saved and pick up where you left off."
            action={
              <Link to="/login" onClick={close}>
                <Button>Sign in</Button>
              </Link>
            }
          />
        </div>
      );
    }

    if (isLoading) return <CartSkeleton />;

    if (isError) {
      return (
        <div className="p-5">
          <ErrorState
            title="Could not load your cart"
            error={error}
            onRetry={() => void refetch()}
            compact
          />
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div className="p-5">
          <EmptyState
            icon={<ShoppingBag />}
            title="Your cart is empty"
            description="Browse the catalogue and add something you love. We will keep it here for you."
            action={
              <Link to="/shop" onClick={close}>
                <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Start shopping</Button>
              </Link>
            }
          />
        </div>
      );
    }

    return (
      <ul className="divide-y divide-border">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0 }}
              transition={{ duration: 0.2 }}
              className="flex gap-4 px-5 py-4"
            >
              <Link
                to={`/product/${item.product.slug}`}
                onClick={close}
                className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <ImageWithFallback
                  src={item.product.images[0]}
                  alt={item.product.name}
                  wrapperClassName="h-20 w-20 rounded-xl border border-border"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/product/${item.product.slug}`}
                    onClick={close}
                    className="line-clamp-2-safe rounded text-sm font-medium text-text hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    {item.product.name}
                  </Link>
                  <IconButton
                    label={`Remove ${item.product.name}`}
                    size="sm"
                    onClick={() =>
                      removeItem.mutate({ item_id: item.id, name: item.product.name })
                    }
                    disabled={removeItem.isPending}
                    className="hover:text-danger"
                  >
                    <Trash2 />
                  </IconButton>
                </div>

                <p className="text-xs text-muted">
                  {item.product.brand} &middot; {item.product.category.name}
                </p>

                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <QuantityStepper
                    size="sm"
                    value={item.quantity}
                    min={1}
                    max={Math.max(1, item.product.stock)}
                    disabled={updateItem.isPending}
                    onChange={(quantity) => updateItem.mutate({ item_id: item.id, quantity })}
                  />
                  <span className="text-sm font-semibold text-text">
                    {formatPrice(item.line_total)}
                  </span>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    );
  };

  const showFooter = isAuthenticated && !isLoading && !isError && items.length > 0;

  return (
    <Drawer
      open={cartOpen}
      onClose={close}
      side="right"
      title={`Your cart${cart?.count ? ` (${cart.count})` : ''}`}
      footer={
        showFooter ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted">
                <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                {remainingForFreeShipping > 0 ? (
                  <span>
                    Add {formatPrice(remainingForFreeShipping)} more for free delivery
                  </span>
                ) : (
                  <span className="font-medium text-success">
                    You have unlocked free delivery
                  </span>
                )}
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2"
                role="progressbar"
                aria-valuenow={Math.round(shippingProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progress toward free delivery"
              >
                <div
                  className="h-full rounded-full bg-brand-gradient transition-all duration-500"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>

            <dl className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-medium text-text">{formatPrice(cart?.subtotal ?? 0)}</dd>
              </div>
              {(cart?.discount ?? 0) > 0 && (
                <div className="flex items-center justify-between text-success">
                  <dt className="inline-flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                    Discount{cart?.coupon ? ` (${cart.coupon.code})` : ''}
                  </dt>
                  <dd className="font-medium">-{formatPrice(cart?.discount ?? 0)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd className="font-medium text-text">
                  {(cart?.shipping ?? 0) === 0 ? 'Free' : formatPrice(cart?.shipping ?? 0)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">GST (5%)</dt>
                <dd className="font-medium text-text">{formatPrice(cart?.tax ?? 0)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 text-base">
                <dt className="font-semibold text-text">Total</dt>
                <dd className="font-display font-bold text-text">
                  {formatPrice(cart?.total ?? 0)}
                </dd>
              </div>
            </dl>

            <div className="grid gap-2">
              <Link to="/checkout" onClick={close}>
                <Button fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Checkout
                </Button>
              </Link>
              <Link to="/cart" onClick={close}>
                <Button variant="outline" fullWidth>
                  View cart
                </Button>
              </Link>
            </div>
          </div>
        ) : undefined
      }
    >
      {renderBody()}
    </Drawer>
  );
}

export default CartDrawer;
