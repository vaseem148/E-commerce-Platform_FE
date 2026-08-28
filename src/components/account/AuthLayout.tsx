import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PackageCheck, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';
import { APP_NAME, FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import { formatPrice } from '@/lib/format';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { Card, CardBody } from '@/components/ui';

interface AuthFeature {
  icon: LucideIcon;
  title: string;
  description: string;
}

const FEATURES: AuthFeature[] = [
  {
    icon: Sparkles,
    title: 'A catalogue worth browsing',
    description: 'Hand-picked products across every category, refreshed every week.',
  },
  {
    icon: PackageCheck,
    title: `Free delivery over ${formatPrice(FREE_SHIPPING_THRESHOLD)}`,
    description: 'Follow every order from packing to doorstep on a live tracker.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by default',
    description: 'Encrypted payments, private data and one-tap cancellations.',
  },
];

export interface AuthLayoutProps {
  /** Large value proposition shown on the brand panel. */
  headline: string;
  blurb: string;
  /** Form card heading. */
  title: string;
  subtitle: string;
  children: ReactNode;
  /** Link across to the other auth page. */
  footer: ReactNode;
}

/**
 * Split-screen shell shared by Login and Register: a brand panel on the left
 * (collapsed away under lg) and the form card on the right.
 */
export function AuthLayout({
  headline,
  blurb,
  title,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  const reduce = useReducedMotion();

  return (
    <div className="grid min-h-[calc(100vh-4rem)] grid-cols-1 lg:min-h-[calc(100vh-4.5rem)] lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-brand-gradient px-12 py-14 lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/10 blur-3xl"
        />

        <Link
          to="/"
          className="relative z-10 inline-flex w-fit items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        >
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 font-display text-xl font-bold text-white ring-1 ring-inset ring-white/30"
          >
            N
          </span>
          <span className="font-display text-2xl font-bold tracking-tight text-white">
            {APP_NAME}
          </span>
        </Link>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 my-12 max-w-lg"
        >
          {/* Marketing copy, not a document heading - the page h1 is the form title. */}
          <p className="text-pretty font-display text-4xl font-bold leading-[1.15] tracking-tight text-white xl:text-[2.75rem]">
            {headline}
          </p>
          <p className="mt-4 text-pretty text-base leading-relaxed text-white/80">{blurb}</p>

          <ul className="mt-10 space-y-5">
            {FEATURES.map((feature, index) => (
              <motion.li
                key={feature.title}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.1 + index * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex items-start gap-4"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-inset ring-white/25"
                >
                  <feature.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-white">{feature.title}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-white/75">
                    {feature.description}
                  </span>
                </span>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <p className="relative z-10 text-sm text-white/65">
          &copy; {new Date().getFullYear()} {APP_NAME}. Modern commerce, beautifully done.
        </p>
      </aside>

      {/* Form panel */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8 lg:py-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg lg:hidden"
          >
            <span
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient font-display text-lg font-bold text-white"
            >
              N
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-text">
              {APP_NAME}
            </span>
          </Link>

          <Card>
            <CardBody className="p-6 sm:p-8">
              <h1 className="font-display text-2xl font-bold tracking-tight text-text">{title}</h1>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{subtitle}</p>
              <div className="mt-7">{children}</div>
            </CardBody>
          </Card>

          <div className="mt-6 text-center text-sm text-muted">{footer}</div>
        </motion.div>
      </div>
    </div>
  );
}

export default AuthLayout;
