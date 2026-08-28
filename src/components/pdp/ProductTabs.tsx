import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Banknote, PackageCheck, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, formatPrice, formatRating } from '@/lib/format';
import {
  FREE_SHIPPING_THRESHOLD,
  LOW_STOCK_THRESHOLD,
  SHIPPING_FEE,
} from '@/lib/constants';
import { Tabs, type TabItem } from '@/components/ui';
import { ReviewsPanel } from './ReviewsPanel';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import type { ProductDetail } from '@/types';

export type ProductTabId = 'description' | 'reviews' | 'shipping';

export interface ProductTabsProps {
  product: ProductDetail;
  active: ProductTabId;
  onChange: (tab: ProductTabId) => void;
  className?: string;
}

function isTabId(value: string): value is ProductTabId {
  return value === 'description' || value === 'reviews' || value === 'shipping';
}

interface SpecRow {
  label: string;
  value: ReactNode;
}

function ShippingRow({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="flex items-start gap-3.5 rounded-2xl border border-border bg-surface p-4">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand [&_svg]:h-[1.05rem] [&_svg]:w-[1.05rem]"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="font-medium text-text">{title}</p>
        <p className="mt-1 text-pretty text-sm leading-relaxed text-muted">{children}</p>
      </div>
    </li>
  );
}

export function ProductTabs({ product, active, onChange, className }: ProductTabsProps) {
  const reduceMotion = useReducedMotion();

  const tabs: TabItem[] = [
    { id: 'description', label: 'Description' },
    { id: 'reviews', label: 'Reviews', badge: product.review_count },
    { id: 'shipping', label: 'Shipping & returns' },
  ];

  const specs = useMemo<SpecRow[]>(() => {
    const rows: SpecRow[] = [
      { label: 'Brand', value: product.brand },
      {
        label: 'Category',
        value: (
          <Link
            to={`/shop/${product.category.slug}`}
            className="rounded font-medium text-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            {product.category.name}
          </Link>
        ),
      },
      { label: 'Rating', value: `${formatRating(product.rating)} / 5 from ${product.review_count} reviews` },
      {
        label: 'Availability',
        value:
          product.stock <= 0
            ? 'Out of stock'
            : product.stock <= LOW_STOCK_THRESHOLD
              ? `Low stock - ${product.stock} left`
              : `In stock - ${product.stock} units`,
      },
      { label: 'Listed', value: formatDate(product.created_at) },
    ];

    if (product.tags.length > 0) {
      rows.push({
        label: 'Tags',
        value: (
          <span className="flex flex-wrap gap-1.5">
            {product.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-medium capitalize text-muted ring-1 ring-inset ring-border"
              >
                {tag}
              </span>
            ))}
          </span>
        ),
      });
    }

    return rows;
  }, [product]);

  const panelMotion = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduceMotion ? 0 : 0.3, ease: 'easeOut' as const },
  };

  return (
    <section aria-label="Product details" className={cn('flex flex-col gap-6', className)}>
      <Tabs
        tabs={tabs}
        active={active}
        onChange={(id) => {
          if (isTabId(id)) onChange(id);
        }}
        className="w-full sm:w-auto sm:self-start"
      />

      {active === 'description' && (
        <motion.div
          key="description"
          {...panelMotion}
          role="tabpanel"
          id="panel-description"
          aria-labelledby="tab-description"
          tabIndex={0}
          className="grid gap-8 rounded-2xl focus-visible:outline-none lg:grid-cols-[minmax(0,1fr)_20rem]"
        >
          <div className="min-w-0">
            <h3 className="font-display text-lg font-semibold text-text">About this product</h3>
            <p className="mt-3 whitespace-pre-line text-pretty text-sm leading-relaxed text-muted sm:text-[0.95rem]">
              {product.description}
            </p>
          </div>

          <div className="min-w-0">
            <h3 className="font-display text-lg font-semibold text-text">At a glance</h3>
            <dl className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
              {specs.map((row) => (
                <div key={row.label} className="flex gap-4 px-4 py-3 text-sm">
                  <dt className="w-24 shrink-0 font-medium text-muted">{row.label}</dt>
                  <dd className="min-w-0 flex-1 text-text">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.div>
      )}

      {active === 'reviews' && (
        <motion.div
          key="reviews"
          {...panelMotion}
          role="tabpanel"
          id="panel-reviews"
          aria-labelledby="tab-reviews"
          tabIndex={0}
          className="focus-visible:outline-none"
        >
          <ReviewsPanel product={product} />
        </motion.div>
      )}

      {active === 'shipping' && (
        <motion.div
          key="shipping"
          {...panelMotion}
          role="tabpanel"
          id="panel-shipping"
          aria-labelledby="tab-shipping"
          tabIndex={0}
          className="focus-visible:outline-none"
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            <ShippingRow icon={<Truck />} title="Standard delivery">
              Dispatched within 24 hours and delivered in 3-5 business days across India.
              Metro pincodes usually land sooner.
            </ShippingRow>

            <ShippingRow icon={<PackageCheck />} title="Shipping charges">
              Free on orders above {formatPrice(FREE_SHIPPING_THRESHOLD)}. A flat{' '}
              {formatPrice(SHIPPING_FEE)} applies below that.
            </ShippingRow>

            <ShippingRow icon={<RotateCcw />} title="7-day returns">
              Changed your mind? Start a return within 7 days of delivery. The item should be
              unused and in its original packaging.
            </ShippingRow>

            <ShippingRow icon={<Banknote />} title="Refunds">
              Refunds reach the original payment method within 5-7 business days of the pickup
              being completed.
            </ShippingRow>

            <ShippingRow icon={<ShieldCheck />} title="Warranty">
              Covered by a 1-year {product.brand} manufacturer warranty against defects.
            </ShippingRow>

            <ShippingRow icon={<PackageCheck />} title="Cash on delivery">
              Available on this product for orders under {formatPrice(50000)}. Pay the courier
              when it arrives.
            </ShippingRow>
          </ul>
        </motion.div>
      )}
    </section>
  );
}

export default ProductTabs;
