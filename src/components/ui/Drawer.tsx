import { useCallback, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from './IconButton';
import { Backdrop, useEscapeKey, useFocusTrap, useLockBodyScroll } from './Overlay';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  side?: 'right' | 'left';
  title?: string;
  children?: ReactNode;
  /** Sticky footer area, e.g. cart totals and checkout buttons. */
  footer?: ReactNode;
  className?: string;
  widthClassName?: string;
}

export function Drawer({
  open,
  onClose,
  side = 'right',
  title,
  children,
  footer,
  className,
  widthClassName = 'w-full max-w-md',
}: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const handleClose = useCallback(() => onClose(), [onClose]);

  useLockBodyScroll(open);
  useEscapeKey(open, handleClose);
  useFocusTrap(open, panelRef);

  if (typeof document === 'undefined') return null;

  const offscreen = side === 'right' ? '100%' : '-100%';

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <Backdrop onClick={handleClose} />

          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title ?? 'Panel'}
            aria-labelledby={title ? titleId : undefined}
            tabIndex={-1}
            initial={{ x: offscreen }}
            animate={{ x: 0 }}
            exit={{ x: offscreen }}
            transition={{ type: 'spring', damping: 32, stiffness: 320, mass: 0.8 }}
            className={cn(
              'absolute inset-y-0 z-50 flex flex-col border-border bg-surface shadow-lift outline-none',
              side === 'right' ? 'right-0 border-l' : 'left-0 border-r',
              widthClassName,
              className,
            )}
          >
            <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
              {title ? (
                <h2 id={titleId} className="font-display text-base font-semibold text-text">
                  {title}
                </h2>
              ) : (
                <span />
              )}
              <IconButton label="Close panel" size="sm" onClick={handleClose}>
                <X />
              </IconButton>
            </header>

            <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>

            {footer && <div className="border-t border-border bg-surface px-5 py-4">{footer}</div>}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export default Drawer;
