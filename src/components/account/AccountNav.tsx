import { Link } from 'react-router-dom';
import { Package, type LucideIcon } from 'lucide-react';
import { cn, initials } from '@/lib/utils';
import { Badge, Card, CardBody } from '@/components/ui';
import type { User } from '@/types';

export interface AccountNavItem {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export interface AccountNavProps {
  user: User;
  items: AccountNavItem[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}

/** Desktop sidebar for the account page: identity card + vertical tab list. */
export function AccountNav({ user, items, active, onChange, className }: AccountNavProps) {
  return (
    <div className={cn('space-y-5', className)}>
      <Card>
        <CardBody className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-gradient font-display text-base font-bold text-white"
          >
            {initials(user.name)}
          </span>

          <div className="min-w-0">
            <p className="truncate font-semibold text-text">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
        </CardBody>
      </Card>

      <nav aria-label="Account sections">
        <ul className="space-y-1.5">
          {items.map((item) => {
            const isActive = item.id === active;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onChange(item.id)}
                  className={cn(
                    'group flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-200',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
                    isActive
                      ? 'border-brand/35 bg-brand/8 shadow-soft'
                      : 'border-transparent hover:border-border hover:bg-surface-2',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                      isActive
                        ? 'bg-brand text-white'
                        : 'bg-surface-2 text-muted group-hover:text-text',
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                  </span>

                  <span className="min-w-0">
                    <span
                      className={cn(
                        'block text-sm font-semibold',
                        isActive ? 'text-brand' : 'text-text',
                      )}
                    >
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                      {item.description}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <Card hover>
        <CardBody>
          <Link
            to="/orders"
            className="flex items-center gap-3.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/16 text-accent"
            >
              <Package className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <span className="text-sm font-semibold text-text">Your orders</span>
                <Badge variant="outline">Track</Badge>
              </span>
              <span className="mt-0.5 block text-xs text-muted">
                History, invoices and cancellations
              </span>
            </span>
          </Link>
        </CardBody>
      </Card>
    </div>
  );
}

export default AccountNav;
