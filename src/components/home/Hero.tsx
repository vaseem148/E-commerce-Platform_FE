import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutGrid, Sparkles, Star, Truck, Users } from 'lucide-react';
import { Badge, Button, Skeleton } from '@/components/ui';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { useFeaturedProducts } from '@/hooks/useProducts';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { formatPrice } from '@/lib/format';
import { APP_NAME, FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';
import { riseContainer, riseItem } from './motion';

/* ------------------------------------------------------------------ */
/* Collage                                                             */
/* ------------------------------------------------------------------ */

interface FloatCardProps {
  product: Product;
  className?: string;
  /** Negative delay so the two cards drift out of phase from the first frame. */
  delay: string;
}

function FloatCard({ product, className, delay }: FloatCardProps) {
  return (
    <div
      style={{ animationDelay: delay }}
      className={cn(
        'animate-float rounded-2xl border border-border bg-surface p-2 shadow-lift motion-reduce:animate-none',
        className,
      )}
    >
      <ImageWithFallback
        src={product.images[0]}
        alt={product.name}
        wrapperClassName="aspect-square w-full rounded-xl"
      />
      <div className="px-1 pb-0.5 pt-2">
        <p className="truncate text-xs font-semibold leading-tight text-text">{product.name}</p>
        <p className="mt-1 text-xs font-bold text-brand">{formatPrice(product.price)}</p>
      </div>
    </div>
  );
}

/** Keeps every collage state at exactly the same footprint. */
function CollageFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-[19rem] sm:max-w-sm lg:mr-0 lg:max-w-md">
      {children}
    </div>
  );
}

function CollageSkeleton() {
  return (
    <CollageFrame>
      <Skeleton className="aspect-[4/5] w-full rounded-3xl" />
      <Skeleton className="absolute -left-4 bottom-12 h-40 w-32 rounded-2xl sm:-left-8 sm:w-40" />
      <Skeleton className="absolute -right-4 top-8 h-36 w-28 rounded-2xl sm:-right-8 sm:w-36" />
    </CollageFrame>
  );
}

/** Empty state: a branded panel rather than a hole in the hero. */
function CollageFallback() {
  return (
    <CollageFrame>
      <div className="flex aspect-[4/5] w-full flex-col items-center justify-center overflow-hidden rounded-3xl bg-brand-gradient px-8 text-center shadow-lift">
        <Sparkles aria-hidden="true" className="h-9 w-9 text-white/80" />
        <p className="mt-4 font-display text-3xl font-bold tracking-tight text-white">{APP_NAME}</p>
        <p className="mt-2 text-sm leading-relaxed text-white/80">
          The next drop lands here. Browse the full catalogue in the meantime.
        </p>
      </div>
    </CollageFrame>
  );
}

function Collage({ products }: { products: Product[] }) {
  const main = products[0];
  const second = products[1];
  const third = products[2];

  if (!main) return <CollageFallback />;

  return (
    <CollageFrame>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-full bg-brand-gradient opacity-22 blur-3xl"
      />

      <Link
        to={`/product/${main.slug}`}
        className="group relative block overflow-hidden rounded-3xl border border-border bg-surface shadow-lift transition-transform duration-500 ease-spring hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
      >
        <ImageWithFallback
          src={main.images[0]}
          alt={main.name}
          loading="eager"
          wrapperClassName="aspect-[4/5] w-full"
          className="transition-transform duration-700 ease-spring group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg via-bg/85 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-brand">
            {main.category.name}
          </p>
          <p className="mt-1 truncate font-display text-lg font-bold tracking-tight text-text">
            {main.name}
          </p>
          <p className="mt-1 text-sm font-semibold text-text">{formatPrice(main.price)}</p>
        </div>
      </Link>

      {second && (
        <FloatCard
          product={second}
          delay="-0.5s"
          className="absolute -left-4 bottom-12 w-32 sm:-left-8 sm:w-40"
        />
      )}
      {third && (
        <FloatCard
          product={third}
          delay="-3.5s"
          className="absolute -right-4 top-8 w-28 sm:-right-8 sm:w-36"
        />
      )}
    </CollageFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Trust row                                                           */
/* ------------------------------------------------------------------ */

function TrustItem({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <li className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand [&_svg]:h-[1.05rem] [&_svg]:w-[1.05rem]"
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-bold leading-tight text-text">{value}</span>
        <span className="block text-xs leading-tight text-muted">{label}</span>
      </span>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

/** Anchor styled to match `<Button variant="outline" size="lg">` - an in-page
 *  jump has to stay a real <a>, so it cannot nest the Button element. */
const anchorButton =
  'inline-flex h-[3.25rem] select-none items-center justify-center gap-2 whitespace-nowrap rounded-xl ' +
  'border border-border px-7 text-base font-medium text-text transition-all duration-200 ease-spring ' +
  'hover:border-brand/60 hover:bg-brand/5 hover:text-brand active:translate-y-px ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg';

export function Hero() {
  const reduced = useReducedMotion();
  const { data, isLoading, isError, error, refetch } = useFeaturedProducts(8);

  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[38rem] bg-grid-fade"
      />

      <div className="container-page relative grid items-center gap-14 py-14 md:py-20 lg:grid-cols-2 lg:gap-12 lg:py-24">
        <motion.div
          variants={riseContainer}
          initial={reduced ? false : 'hidden'}
          animate="show"
          className="max-w-xl"
        >
          <motion.div variants={riseItem}>
            <Badge variant="brand" size="md">
              <Sparkles aria-hidden="true" />
              New season drop
            </Badge>
          </motion.div>

          <motion.h1
            id="hero-heading"
            variants={riseItem}
            className="mt-5 text-balance font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-text sm:text-5xl lg:text-6xl"
          >
            Everyday essentials, <span className="text-gradient">elevated</span>.
          </motion.h1>

          <motion.p
            variants={riseItem}
            className="mt-5 max-w-lg text-pretty text-base leading-relaxed text-muted sm:text-lg"
          >
            Eight departments, hundreds of hand-checked products and pricing that never needs a
            decoder ring. Order before the evening cut-off and most of {APP_NAME} reaches you in two
            days.
          </motion.p>

          <motion.div variants={riseItem} className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/shop" className="rounded-xl focus-visible:outline-none">
              <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Shop now
              </Button>
            </Link>

            <a href="#categories" className={anchorButton}>
              <LayoutGrid aria-hidden="true" className="h-4 w-4" />
              Browse categories
            </a>
          </motion.div>

          <motion.ul
            variants={riseItem}
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 border-t border-border pt-7"
          >
            <TrustItem icon={<Users />} value="10k+" label="happy customers" />
            <TrustItem
              icon={<Star className="fill-accent text-accent" />}
              value="4.8 average"
              label="from verified reviews"
            />
            <TrustItem
              icon={<Truck />}
              value="Free shipping"
              label={`on orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}`}
            />
          </motion.ul>
        </motion.div>

        <div className="lg:pl-6">
          {isLoading ? (
            <CollageSkeleton />
          ) : isError ? (
            <div className="mx-auto w-full max-w-sm lg:mr-0 lg:max-w-md">
              <ErrorState
                compact
                title="Showcase unavailable"
                error={error}
                onRetry={() => {
                  void refetch();
                }}
              />
            </div>
          ) : (
            <Collage products={data ?? []} />
          )}
        </div>
      </div>
    </section>
  );
}

export default Hero;
