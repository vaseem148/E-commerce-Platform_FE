import { useCallback, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from './IconButton';
import { Backdrop, useEscapeKey, useFocusTrap, useLockBodyScroll } from './Overlay';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  size?: ModalSize;
  children?: ReactNode;
  /** Optional sticky footer row (buttons). */
  footer?: ReactNode;
  description?: string;
  className?: string;
}

const sizes: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export function Modal({
  open,
  onClose,
  title,
  size = 'md',
  children,
  footer,
  description,
  className,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();

  const handleClose = useCallback(() => onClose(), [onClose]);

  useLockBodyScroll(open);
  useEscapeKey(open, handleClose);
  useFocusTrap(open, panelRef);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <Backdrop onClick={handleClose} />

          <div className="relative z-50 flex min-h-full items-end justify-center p-4 sm:items-center">
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={title ? titleId : undefined}
              aria-describedby={description ? descId : undefined}
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                'relative w-full rounded-3xl border border-border bg-surface shadow-lift outline-none',
                sizes[size],
                className,
              )}
            >
              {(title || description) && (
                <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
                  <div className="min-w-0">
                    {title && (
                      <h2 id={titleId} className="font-display text-lg font-semibold text-text">
                        {title}
                      </h2>
                    )}
                    {description && (
                      <p id={descId} className="mt-1 text-sm text-muted">
                        {description}
                      </p>
                    )}
                  </div>
                  <IconButton label="Close dialog" size="sm" onClick={handleClose}>
                    <X />
                  </IconButton>
                </div>
              )}

              {!title && !description && (
                <div className="absolute right-4 top-4">
                  <IconButton label="Close dialog" size="sm" onClick={handleClose}>
                    <X />
                  </IconButton>
                </div>
              )}

              <div className="max-h-[70vh] overflow-y-auto px-6 py-5">{children}</div>

              {footer && (
                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-6 py-4">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export default Modal;
