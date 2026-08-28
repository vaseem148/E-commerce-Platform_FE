import { AlertTriangle, RotateCcw } from 'lucide-react';
import { formatDate, formatPrice } from '@/lib/format';
import { Button, Modal } from '@/components/ui';
import { useCancelOrder } from './orderQueries';
import type { Order } from '@/types';

export interface CancelOrderDialogProps {
  /** The order awaiting confirmation, or null when the dialog is closed. */
  order: Order | null;
  onClose: () => void;
  onCancelled?: (order: Order) => void;
}

/** Confirmation dialog for customer-initiated order cancellation. */
export function CancelOrderDialog({ order, onClose, onCancelled }: CancelOrderDialogProps) {
  const mutation = useCancelOrder();

  const handleConfirm = () => {
    if (!order) return;
    mutation.mutate(order.order_number, {
      onSuccess: (cancelled) => {
        onCancelled?.(cancelled);
        onClose();
      },
    });
  };

  const willRefund = order?.payment_status === 'paid';
  const itemCount = order?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <Modal
      open={order !== null}
      onClose={onClose}
      size="sm"
      title="Cancel this order?"
      description="Cancelling releases the items back into stock straight away."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={mutation.isPending}>
            Keep my order
          </Button>
          <Button variant="danger" loading={mutation.isPending} onClick={handleConfirm}>
            Cancel order
          </Button>
        </>
      }
    >
      {order && (
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-surface-2 px-4 py-3.5 text-sm">
            <p className="font-display font-semibold text-text">{order.order_number}</p>
            <p className="mt-1 text-muted">
              Placed {formatDate(order.created_at)} &middot; {itemCount}{' '}
              {itemCount === 1 ? 'item' : 'items'} &middot; {formatPrice(order.total)}
            </p>
          </div>

          {willRefund ? (
            <p className="flex items-start gap-2 rounded-xl border border-brand/25 bg-brand/8 px-3.5 py-3 text-sm text-text">
              <RotateCcw aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span>
                Your payment of {formatPrice(order.total)} will be refunded to the original method
                within 5 to 7 working days.
              </span>
            </p>
          ) : (
            <p className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 px-3.5 py-3 text-sm text-text">
              <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <span>This cannot be undone. You would need to place a new order to buy again.</span>
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}

export default CancelOrderDialog;
