import type {
  HTMLAttributes,
  ReactNode,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from 'react';
import type { MotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * Shared table furniture for the admin management screens.
 *
 * Every admin list renders twice: a real <table> from `md` up, and a stacked
 * list of cards below it. `TableShell` owns the desktop half, `MobileList`
 * and `MobileCard` own the small-screen half.
 */

export interface TableShellProps {
  /** Screen-reader caption describing what the table lists. */
  caption: string;
  /** A single <tr> of <Th> cells. */
  head: ReactNode;
  /** The <tr> body rows. */
  children: ReactNode;
  className?: string;
  /** Minimum table width before horizontal scrolling kicks in. */
  minWidthClassName?: string;
}

export function TableShell({
  caption,
  head,
  children,
  className,
  minWidthClassName = 'min-w-[52rem]',
}: TableShellProps) {
  return (
    <div
      className={cn(
        'hidden overflow-x-auto rounded-2xl border border-border bg-surface shadow-soft md:block',
        className,
      )}
    >
      <table className={cn('w-full border-collapse text-left', minWidthClassName)}>
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-border bg-surface-2/60">{head}</thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}

export function Th({ className, children, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope="col"
      className={cn(
        'whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted',
        className,
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function Td({ className, children, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn('px-4 py-3.5 align-middle text-sm text-text', className)} {...props}>
      {children}
    </td>
  );
}

export interface MobileListProps extends HTMLAttributes<HTMLUListElement> {
  children: ReactNode;
}

export function MobileList({ className, children, ...props }: MobileListProps) {
  return (
    <ul className={cn('space-y-3 md:hidden', className)} {...props}>
      {children}
    </ul>
  );
}

export interface MobileCardProps extends HTMLAttributes<HTMLLIElement> {
  children: ReactNode;
}

export function MobileCard({ className, children, ...props }: MobileCardProps) {
  return (
    <li
      className={cn(
        'rounded-2xl border border-border bg-surface p-4 shadow-soft',
        className,
      )}
      {...props}
    >
      {children}
    </li>
  );
}

export interface CardRowProps {
  label: string;
  children: ReactNode;
  className?: string;
}

/** A label / value pair inside a stacked mobile card. */
export function CardRow({ label, children, className }: CardRowProps) {
  return (
    <div className={cn('flex items-center justify-between gap-3 py-1', className)}>
      <span className="shrink-0 text-xs font-medium uppercase tracking-wide text-muted">
        {label}
      </span>
      <span className="min-w-0 text-right text-sm text-text">{children}</span>
    </div>
  );
}

/**
 * Entrance animation for a list row: fade plus a 12px rise, staggered by 0.05s
 * and capped so long pages never wait on a queue of delays.
 */
export function rowMotion(index: number, reduce: boolean): MotionProps {
  if (reduce) return {};
  return {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.32, delay: Math.min(index, 8) * 0.05, ease: 'easeOut' },
  };
}

export default TableShell;
