import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  /** Optional "view all" style link on the right. */
  linkTo?: string;
  linkLabel?: string;
  align?: 'left' | 'center';
  actions?: ReactNode;
  className?: string;
}

/** Storefront section header used by Home, Shop and product detail sections. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  linkTo,
  linkLabel = 'View all',
  align = 'left',
  actions,
  className,
}: SectionHeadingProps) {
  const centered = align === 'center';

  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-4 sm:mb-10',
        centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className={cn('min-w-0', centered && 'max-w-2xl')}>
        {eyebrow && (
          <span className="mb-2 inline-flex items-center rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand">
            {eyebrow}
          </span>
        )}

        <h2 className="font-display text-2xl font-bold tracking-tight text-text sm:text-3xl">
          {title}
        </h2>

        {description && (
          <p className="mt-2 text-pretty text-sm leading-relaxed text-muted sm:text-base">
            {description}
          </p>
        )}
      </div>

      {(linkTo || actions) && (
        <div className={cn('flex shrink-0 items-center gap-3', centered && 'justify-center')}>
          {actions}
          {linkTo && (
            <Link
              to={linkTo}
              className="group inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-brand transition-colors hover:text-brand-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              {linkLabel}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default SectionHeading;
