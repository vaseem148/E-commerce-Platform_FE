import type { ReactNode } from 'react';
import { Check, MapPin, Phone } from 'lucide-react';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { Address } from '@/types';

export interface AddressCardProps {
  address: Address;
  /** Radio group name. Supply it together with onSelect to make the card selectable. */
  name?: string;
  selected?: boolean;
  onSelect?: () => void;
  /** Edit / delete controls rendered in the top-right corner. */
  actions?: ReactNode;
  className?: string;
}

/** The postal block, the way it would appear on a shipping label. */
export function formatAddressLines(address: Address): string[] {
  return [
    address.line1,
    address.line2 ?? '',
    `${address.city}, ${address.state} ${address.pincode}`,
  ].filter((line) => line.trim().length > 0);
}

/** A saved shipping address, either as a static card or as a radio option. */
export function AddressCard({
  address,
  name,
  selected = false,
  onSelect,
  actions,
  className,
}: AddressCardProps) {
  const selectable = Boolean(name && onSelect);
  const lines = formatAddressLines(address);

  /* Phrasing-level markup only, so the same block is valid inside a <label>. */
  const body = (
    <>
      <span className="flex items-start justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-semibold text-text">{address.full_name}</span>
          {address.is_default && <Badge variant="brand">Default</Badge>}
        </span>

        {actions ? (
          <span className="flex shrink-0 items-center gap-1">{actions}</span>
        ) : selectable ? (
          <span
            aria-hidden="true"
            className={cn(
              'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-200',
              selected ? 'border-brand bg-brand text-white' : 'border-border bg-surface',
            )}
          >
            {selected && <Check className="h-3 w-3" strokeWidth={3} />}
          </span>
        ) : null}
      </span>

      <span className="mt-2 block text-sm leading-relaxed text-muted">
        <span className="flex items-start gap-1.5">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0">
            {lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </span>
        </span>
        <span className="mt-1 flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {address.phone}
        </span>
      </span>
    </>
  );

  if (!selectable) {
    return (
      <address
        className={cn(
          'block rounded-2xl border border-border bg-surface p-4 not-italic',
          className,
        )}
      >
        {body}
      </address>
    );
  }

  return (
    <label
      className={cn(
        'relative block cursor-pointer rounded-2xl border p-4 transition-all duration-200 ease-spring',
        selected
          ? 'border-brand bg-brand/5 shadow-glow'
          : 'border-border bg-surface hover:border-brand/50 hover:bg-surface-2/50',
        className,
      )}
    >
      <input
        type="radio"
        name={name}
        value={address.id}
        checked={selected}
        onChange={() => onSelect?.()}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl ring-brand ring-offset-2 ring-offset-bg peer-focus-visible:ring-2"
      />
      {body}
    </label>
  );
}

export default AddressCard;
