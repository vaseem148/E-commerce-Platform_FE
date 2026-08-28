import { Home, MapPin, Pencil, Star, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge, Button, Card, CardBody } from '@/components/ui';
import type { Address } from '@/types';

export interface AddressCardProps {
  address: Address;
  onEdit: (address: Address) => void;
  onDelete: (address: Address) => void;
  onSetDefault: (address: Address) => void;
  /** True while this specific card has a mutation in flight. */
  busy?: boolean;
  className?: string;
}

/** One saved shipping address with edit / delete / set-default actions. */
export function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
  busy = false,
  className,
}: AddressCardProps) {
  const lines = [address.line1, address.line2].filter(Boolean).join(', ');

  return (
    <Card
      className={cn(
        'h-full transition-colors',
        address.is_default && 'border-brand/40 ring-1 ring-inset ring-brand/15',
        className,
      )}
    >
      <CardBody className="flex h-full flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              aria-hidden="true"
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                address.is_default ? 'bg-brand/12 text-brand' : 'bg-surface-2 text-muted',
              )}
            >
              {address.is_default ? <Home className="h-5 w-5" /> : <MapPin className="h-5 w-5" />}
            </span>

            <div className="min-w-0">
              <p className="truncate font-semibold text-text">{address.full_name}</p>
              <p className="mt-0.5 text-sm text-muted">{address.phone}</p>
            </div>
          </div>

          {address.is_default && <Badge variant="brand">Default</Badge>}
        </div>

        <address className="not-italic text-sm leading-relaxed text-muted">
          {lines}
          <br />
          {address.city}, {address.state} {address.pincode}
        </address>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => onEdit(address)}
            leftIcon={<Pencil className="h-3.5 w-3.5" />}
          >
            Edit
          </Button>

          {!address.is_default && (
            <Button
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={() => onSetDefault(address)}
              leftIcon={<Star className="h-3.5 w-3.5" />}
            >
              Set default
            </Button>
          )}

          <Button
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() => onDelete(address)}
            className="ml-auto text-danger hover:bg-danger/10 hover:text-danger"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
          >
            Delete
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

export default AddressCard;
