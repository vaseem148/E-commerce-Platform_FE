import { useEffect, useState, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import { truncate } from '@/lib/utils';
import { Button, PriceTag } from '@/components/ui';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import type { ProductDetail } from '@/types';

export interface StickyBuyBarProps {
  product: ProductDetail;
  /** The main action row. The bar appears once this scrolls above the viewport. */
  watchRef: RefObject<HTMLElement>;
  onAddToCart: () => void;
  adding: boolean;
}

/**
 * Compact buy bar pinned to the bottom on small screens, revealed only after
 * the real "Add to cart" button has scrolled out of view.
 */
export function StickyBuyBar({ product, watchRef, onAddToCart, adding }: StickyBuyBarProps) {
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const target = watchRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0, rootMargin: '0px 0px -40% 0px' },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [watchRef]);

  const outOfStock = product.stock <= 0;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: reduceMotion ? 0 : 0.25, ease: 'easeOut' }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 px-4 py-3 shadow-lift backdrop-blur-xl lg:hidden"
        >
          <div className="mx-auto flex max-w-3xl items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-muted">
                {truncate(product.name, 42)}
              </p>
              <PriceTag
                price={product.price}
                compareAt={product.compare_at_price}
                size="sm"
                hideDiscount
                className="mt-0.5"
              />
            </div>

            <Button
              className="shrink-0"
              disabled={outOfStock}
              loading={adding}
              onClick={onAddToCart}
              leftIcon={<ShoppingCart className="h-4 w-4" />}
            >
              {outOfStock ? 'Out of stock' : 'Add to cart'}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default StickyBuyBar;
