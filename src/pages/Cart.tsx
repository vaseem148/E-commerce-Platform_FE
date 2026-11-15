import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import { Button, Card, CardBody, EmptyState, Modal, Skeleton } from '@/components/ui';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { CartLineItem } from '@/components/checkout/CartLineItem';
import { CouponBox } from '@/components/checkout/CouponBox';
import { OrderSummary, OrderSummarySkeleton } from '@/components/checkout/OrderSummary';
import { cartKeys, useCart, useClearCart, useUpdateCartItem } from '@/hooks/useCart';
import { useFeaturedProducts } from '@/hooks/useProducts';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { useAuthStore } from '@/store/auth';
import { api, getErrorMessage } from '@/lib/api';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Cart as CartModel, CartItem, Product } from '@/types';

/* ------------------------------------------------------------------ */
/* Remove + undo                                                       */
/* ------------------------------------------------------------------ */

/**
 * Removal is handled locally rather than through useRemoveCartItem so the
 * confirmation can carry an Undo action instead of a plain toast.
 */
function useRemoveWithUndo() {
  const queryClient = useQueryClient();

  const sync = (cart: CartModel) => {
    queryClient.setQueryData(cartKeys.all, cart);
    void queryClient.invalidateQueries({ queryKey: cartKeys.all });
  };

  const restore = useMutation<CartModel, unknown, { product_id: number; quantity: number }>({
    mutationFn: async ({ product_id, quantity }) => {
      const { data } = await api.post<CartModel>('/cart/items', { product_id, quantity });
      return data;
    },
    onSuccess: (cart) => {
      sync(cart);
      toast.success('Item restored to your cart');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const remove = useMutation<CartModel, unknown, CartItem>({
    mutationFn: async (item) => {
      const { data } = await api.delete<CartModel>(`/cart/items/${item.id}`);
      return data;
    },
    onSuccess: (cart, item) => {
      sync(cart);
      toast.custom(
        (instance) => (
          <div
            className={cn(
              'pointer-events-auto flex w-[22rem] max-w-[calc(100vw-2rem)] items-center gap-3',
              'rounded-2xl border border-border bg-surface px-4 py-3 shadow-lift transition-opacity duration-200',
              instance.visible ? 'opacity-100' : 'opacity-0',
            )}
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-muted"
            >
              <Trash2 className="h-4 w-4" />
            </span>

            <p className="min-w-0 flex-1 text-sm text-text">
              <span className="line-clamp-2-safe font-medium">{item.product.name}</span>
              <span className="text-xs text-muted">Removed from your cart</span>
            </p>

            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Undo2 className="h-3.5 w-3.5" />}
              onClick={() => {
                toast.dismiss(instance.id);
                restore.mutate({
                  product_id: item.product.id,
                  quantity: item.quantity,
                });
              }}
            >
              Undo
            </Button>
          </div>
        ),
        { duration: 6000 },
      );
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return { remove, restore };
}

/* ------------------------------------------------------------------ */
/* Loading + empty state pieces                                        */
/* ------------------------------------------------------------------ */

function CartItemsSkeleton() {
  return (
    <ul className="space-y-4" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <li
          key={index}
          className="rounded-2xl border border-border bg-surface p-4 shadow-soft sm:p-5"
        >
          <div className="flex gap-4">
            <Skeleton className="h-24 w-24 shrink-0 rounded-xl sm:h-28 sm:w-28" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-4 w-24" />
              <div className="flex items-end justify-between gap-3 pt-1">
                <Skeleton className="h-9 w-28 rounded-xl" />
                <Skeleton className="h-6 w-20" />
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function FeaturedTile({ product, index }: { product: Product; index: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: reduceMotion ? 0 : index * 0.05,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <Link
        to={`/product/${product.slug}`}
        className="group block rounded-2xl border border-border bg-surface p-3 shadow-soft transition-all duration-300 ease-spring hover:-translate-y-1 hover:border-brand/30 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        <ImageWithFallback
          src={product.images[0]}
          alt={product.name}
          wrapperClassName="aspect-square w-full rounded-xl"
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <p className="mt-3 line-clamp-2-safe text-sm font-medium text-text">{product.name}</p>
        <p className="mt-1 text-xs text-muted">{product.brand}</p>
        <p className="mt-1.5 font-display text-sm font-bold text-text">
          {formatPrice(product.price)}
        </p>
      </Link>
    </motion.li>
  );
}

function FeaturedStrip() {
  const { data, isLoading, isError, error, refetch } = useFeaturedProducts(4);

  if (isLoading) {
    return (
      <div className="mt-10">
        <div className="mb-4 h-5 w-48 animate-pulse rounded bg-surface-2" aria-hidden="true" />
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <li key={index} className="rounded-2xl border border-border bg-surface p-3">
              <Skeleton className="aspect-square w-full rounded-xl" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-2 h-3 w-1/2" />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        compact
        className="mt-10"
        title="Could not load recommendations"
        error={error}
        onRetry={() => void refetch()}
      />
    );
  }

  const products = data ?? [];
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="featured-heading" className="mt-10">
      <h2
        id="featured-heading"
        className="mb-4 flex items-center justify-center gap-2 font-display text-lg font-semibold text-text"
      >
        <Sparkles className="h-4 w-4 text-brand" aria-hidden="true" />
        Popular right now
      </h2>

      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map((product, index) => (
          <FeaturedTile key={product.id} product={product} index={index} />
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function Cart() {
  useDocumentTitle('Your cart');
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { data: cart, isLoading, isError, error, refetch } = useCart();

  const updateItem = useUpdateCartItem();
  const clearCart = useClearCart();
  const { remove, restore } = useRemoveWithUndo();

  const [confirmClear, setConfirmClear] = useState(false);

  const items = cart?.items ?? [];
  const hasItems = items.length > 0;
  const mutating =
    updateItem.isPending || remove.isPending || restore.isPending || clearCart.isPending;

  const blockedItem = items.find(
    (item) => item.product.stock <= 0 || item.quantity > item.product.stock,
  );
  const checkoutHref = isAuthenticated ? '/checkout' : '/login?redirect=/checkout';

  const handleClear = () => {
    clearCart.mutate(undefined, {
      onSettled: () => setConfirmClear(false),
    });
  };

  const summary = cart ?? {
    items: [],
    count: 0,
    subtotal: 0,
    discount: 0,
    shipping: 0,
    tax: 0,
    total: 0,
    coupon: null,
  };

  return (
    <div className="container-page py-8 md:py-12">
      <PageHeader
        title="Your cart"
        description={
          hasItems
            ? 'Review your items, apply a coupon and head to checkout when you are ready.'
            : 'Everything you add to your bag shows up here.'
        }
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Cart' }]}
        actions={
          hasItems ? (
            <>
              <Link to="/shop">
                <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Continue shopping
                </Button>
              </Link>
              <Button
                variant="ghost"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => setConfirmClear(true)}
                disabled={mutating}
                className="hover:bg-danger/10 hover:text-danger"
              >
                Clear cart
              </Button>
            </>
          ) : undefined
        }
      />

      {isError ? (
        <ErrorState
          title="We could not load your cart"
          error={error}
          onRetry={() => void refetch()}
        />
      ) : isLoading ? (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-10">
          <div>
            <CartItemsSkeleton />
          </div>
          <div>
            <OrderSummarySkeleton />
          </div>
        </div>
      ) : !hasItems ? (
        <div>
          <EmptyState
            icon={<ShoppingBag />}
            title={isAuthenticated ? 'Your cart is empty' : 'Your cart is waiting'}
            description={
              isAuthenticated
                ? 'You have not added anything yet. Explore the catalogue and find something you love.'
                : 'Sign in to see the items you saved, or start browsing right away.'
            }
            action={
              <>
                <Link to="/shop">
                  <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Start shopping</Button>
                </Link>
                {!isAuthenticated && (
                  <Link to="/login?redirect=/cart">
                    <Button variant="outline">Sign in</Button>
                  </Link>
                )}
              </>
            }
          />

          <FeaturedStrip />
        </div>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-10">
          <section aria-label="Items in your cart">
            <ul className="space-y-4">
              <AnimatePresence initial={false} mode="popLayout">
                {items.map((item, index) => (
                  <CartLineItem
                    key={item.id}
                    item={item}
                    index={index}
                    disabled={mutating}
                    onQuantityChange={(quantity) =>
                      updateItem.mutate({ item_id: item.id, quantity })
                    }
                    onRemove={() => remove.mutate(item)}
                  />
                ))}
              </AnimatePresence>
            </ul>

            <Card className="mt-6">
              <CardBody className="flex flex-wrap items-center justify-between gap-3 py-4">
                <p className="text-sm text-muted">
                  Free shipping on orders over{' '}
                  <span className="font-semibold text-text">
                    {formatPrice(FREE_SHIPPING_THRESHOLD)}
                  </span>{' '}
                  &middot; easy
                  30-day returns
                </p>
                <Link to="/shop">
                  <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                    Keep shopping
                  </Button>
                </Link>
              </CardBody>
            </Card>
          </section>

          <aside aria-label="Order summary">
            <OrderSummary
              cart={summary}
              footer={
                <>
                  {blockedItem ? (
                    <>
                      <Button fullWidth size="lg" disabled>
                        Proceed to checkout
                      </Button>
                      <p role="alert" className="text-center text-xs font-medium text-danger">
                        Update the highlighted item before checking out.
                      </p>
                    </>
                  ) : (
                    <Link to={checkoutHref} className="block">
                      <Button
                        fullWidth
                        size="lg"
                        disabled={mutating}
                        rightIcon={<ArrowRight className="h-4 w-4" />}
                      >
                        Proceed to checkout
                      </Button>
                    </Link>
                  )}

                  {!isAuthenticated && (
                    <p className="text-center text-xs text-muted">
                      You will be asked to sign in first.
                    </p>
                  )}
                </>
              }
            >
              <CouponBox coupon={summary.coupon} disabled={mutating} />
            </OrderSummary>
          </aside>
        </div>
      )}

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear your cart?"
        description="This removes every item from your cart. It cannot be undone."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmClear(false)}>
              Keep items
            </Button>
            <Button variant="danger" loading={clearCart.isPending} onClick={handleClear}>
              Clear cart
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          {items.length === 1
            ? '1 item will be removed.'
            : `${items.length} items will be removed.`}{' '}
          Anything you want to keep can be saved to your wishlist instead.
        </p>
      </Modal>
    </div>
  );
}

export default Cart;
