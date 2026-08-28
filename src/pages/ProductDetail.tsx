import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { ArrowLeft, PackageOpen } from 'lucide-react';
import { APP_NAME } from '@/lib/constants';
import { useProduct } from '@/hooks/useProducts';
import { useAddToCart } from '@/hooks/useCart';
import { useToggleWishlist, useWishlistIds } from '@/hooks/useWishlist';
import { useAuthStore } from '@/store/auth';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { Breadcrumbs, EmptyState } from '@/components/ui';
import { ErrorState } from '@/components/common/ErrorState';
import { ProductGallery } from '@/components/pdp/ProductGallery';
import { ProductInfo } from '@/components/pdp/ProductInfo';
import { ProductTabs, type ProductTabId } from '@/components/pdp/ProductTabs';
import { RelatedProducts } from '@/components/pdp/RelatedProducts';
import { ProductDetailSkeleton } from '@/components/pdp/ProductDetailSkeleton';
import { StickyBuyBar } from '@/components/pdp/StickyBuyBar';

type PendingAction = 'add' | 'buy' | null;

const linkButtonClass =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-gradient px-5 text-sm font-medium text-white shadow-soft transition-all duration-200 ease-spring hover:shadow-lift hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg';

const linkGhostClass =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 text-sm font-medium text-text transition-all duration-200 ease-spring hover:border-brand/60 hover:bg-brand/5 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const { data: product, isPending, isError, error, refetch } = useProduct(slug);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const wishlistIds = useWishlistIds();
  const addToCart = useAddToCart();
  const toggleWishlist = useToggleWishlist();

  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<ProductTabId>('description');
  const [pending, setPending] = useState<PendingAction>(null);

  const actionsRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  /* A new slug is a new product: reset every piece of local state. */
  useEffect(() => {
    setQuantity(1);
    setTab('description');
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    const previous = document.title;
    document.title = `${product.name} | ${APP_NAME}`;
    return () => {
      document.title = previous;
    };
  }, [product]);

  const requireAuth = useCallback((): boolean => {
    if (isAuthenticated) return true;
    toast.error('Please sign in to continue');
    navigate(`/login?redirect=${encodeURIComponent(`${location.pathname}${location.search}`)}`);
    return false;
  }, [isAuthenticated, location.pathname, location.search, navigate]);

  const handleAddToCart = useCallback(() => {
    if (!product || !requireAuth()) return;
    setPending('add');
    addToCart.mutate(
      { product_id: product.id, quantity, name: product.name },
      { onSettled: () => setPending(null) },
    );
  }, [product, quantity, requireAuth, addToCart]);

  const handleBuyNow = useCallback(async () => {
    if (!product || !requireAuth()) return;
    setPending('buy');
    try {
      await addToCart.mutateAsync({ product_id: product.id, quantity, name: product.name });
      navigate('/checkout');
    } catch {
      /* useAddToCart already surfaced the failure as a toast. */
    } finally {
      setPending(null);
    }
  }, [product, quantity, requireAuth, addToCart, navigate]);

  const handleToggleWishlist = useCallback(() => {
    if (!product || !requireAuth()) return;
    toggleWishlist.mutate({
      productId: product.id,
      isWishlisted: wishlistIds.has(product.id),
      name: product.name,
    });
  }, [product, requireAuth, toggleWishlist, wishlistIds]);

  const showReviews = useCallback(() => {
    setTab('reviews');
    window.requestAnimationFrame(() => {
      tabsRef.current?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }, [reduceMotion]);

  /* ---------------------------------------------------------------- */
  /* States                                                            */
  /* ---------------------------------------------------------------- */

  if (isError || !slug) {
    const notFound = !slug || (isAxiosError(error) && error.response?.status === 404);

    if (notFound) {
      return (
        <div className="container-page py-16 sm:py-24">
          <EmptyState
            icon={<PackageOpen />}
            title="We could not find that product"
            description="It may have sold out, been renamed, or the link could be out of date. The rest of the catalog is still here."
            action={
              <>
                <Link to="/shop" className={linkButtonClass}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to shop
                </Link>
                <Link to="/" className={linkGhostClass}>
                  Go to home
                </Link>
              </>
            }
          />
        </div>
      );
    }

    return (
      <div className="container-page py-16 sm:py-24">
        <ErrorState
          title="This product did not load"
          error={error}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  if (isPending || !product) return <ProductDetailSkeleton />;

  const outOfStock = product.stock <= 0;

  return (
    <article className="container-page py-6 pb-24 sm:py-8 lg:pb-16">
      <Breadcrumbs
        className="mb-6"
        items={[
          { label: 'Home', to: '/' },
          { label: product.category.name, to: `/shop/${product.category.slug}` },
          { label: product.name },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <motion.div
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' }}
          className="min-w-0"
        >
          <ProductGallery
            images={product.images}
            name={product.name}
            discountPercent={product.discount_percent}
            outOfStock={outOfStock}
          />
        </motion.div>

        <div className="min-w-0">
          <ProductInfo
            product={product}
            quantity={quantity}
            onQuantityChange={setQuantity}
            onAddToCart={handleAddToCart}
            onBuyNow={() => void handleBuyNow()}
            onToggleWishlist={handleToggleWishlist}
            isWishlisted={wishlistIds.has(product.id)}
            addingToCart={addToCart.isPending && pending === 'add'}
            buyingNow={addToCart.isPending && pending === 'buy'}
            wishlistPending={toggleWishlist.isPending}
            onReviewsClick={showReviews}
            actionsRef={actionsRef}
          />
        </div>
      </div>

      <div ref={tabsRef} className="mt-14 scroll-mt-24 sm:mt-16">
        <ProductTabs product={product} active={tab} onChange={setTab} />
      </div>

      <div className="mt-16 sm:mt-20">
        <RelatedProducts products={product.related} categorySlug={product.category.slug} />
      </div>

      <StickyBuyBar
        product={product}
        watchRef={actionsRef}
        onAddToCart={handleAddToCart}
        adding={addToCart.isPending && pending === 'add'}
      />
    </article>
  );
}

export default ProductDetailPage;
