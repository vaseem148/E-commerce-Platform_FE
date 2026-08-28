import type { ReactNode } from 'react';
import { Button, Modal } from '@/components/ui';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  /** Body copy explaining exactly what the action will do. */
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/**
 * Destructive / irreversible actions route through here so nothing important
 * happens on a single stray click. Escape and the backdrop both cancel.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {typeof description === 'string' ? (
        <p className="text-sm leading-relaxed text-muted">{description}</p>
      ) : (
        description
      )}
    </Modal>
  );
}

export default ConfirmDialog;
