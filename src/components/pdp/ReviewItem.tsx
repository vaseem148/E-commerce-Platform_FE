import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { cn, initials } from '@/lib/utils';
import { formatDate, formatRelative } from '@/lib/format';
import { Badge, Button, IconButton, Modal, Rating } from '@/components/ui';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import type { Review } from '@/types';

export interface ReviewItemProps {
  review: Review;
  /** True for the signed-in customer's own review. */
  canDelete?: boolean;
  isOwn?: boolean;
  deleting?: boolean;
  onDelete?: (reviewId: number) => void;
  /** Stagger index for the entrance animation. */
  index?: number;
  className?: string;
}

export function ReviewItem({
  review,
  canDelete = false,
  isOwn = false,
  deleting = false,
  onDelete,
  index = 0,
  className,
}: ReviewItemProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const handleConfirm = () => {
    onDelete?.(review.id);
    setConfirmOpen(false);
  };

  return (
    <motion.article
      initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.35,
        delay: reduceMotion ? 0 : index * 0.05,
        ease: 'easeOut',
      }}
      aria-label={`Review by ${review.user.name}`}
      className={cn('rounded-2xl border border-border bg-surface p-4 sm:p-5', className)}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        {review.user.avatar_url ? (
          <ImageWithFallback
            src={review.user.avatar_url}
            alt={`${review.user.name}'s avatar`}
            wrapperClassName="h-10 w-10 shrink-0 rounded-full sm:h-11 sm:w-11"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/12 text-sm font-semibold text-brand sm:h-11 sm:w-11"
          >
            {initials(review.user.name)}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="truncate font-semibold text-text">{review.user.name}</p>
            {isOwn && (
              <Badge variant="brand" size="sm">
                You
              </Badge>
            )}
            <time
              dateTime={review.created_at}
              title={formatDate(review.created_at)}
              className="text-xs text-muted"
            >
              {formatRelative(review.created_at)}
            </time>
          </div>

          <div className="mt-1.5">
            <Rating value={review.rating} size="sm" />
          </div>

          {review.title && (
            <h4 className="mt-3 font-display text-sm font-semibold text-text sm:text-base">
              {review.title}
            </h4>
          )}

          {review.comment && (
            <p className="mt-1.5 whitespace-pre-line text-pretty text-sm leading-relaxed text-muted">
              {review.comment}
            </p>
          )}
        </div>

        {canDelete && (
          <IconButton
            label="Delete your review"
            size="sm"
            onClick={() => setConfirmOpen(true)}
            disabled={deleting}
            className="hover:bg-danger/10 hover:text-danger"
          >
            <Trash2 />
          </IconButton>
        )}
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Delete this review?"
        description="Your rating will be removed from this product straight away. This cannot be undone."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              Keep it
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleConfirm}>
              Delete review
            </Button>
          </>
        }
      >
        <div className="rounded-xl border border-border bg-surface-2/60 p-4">
          <Rating value={review.rating} size="sm" />
          {review.title && <p className="mt-2 font-semibold text-text">{review.title}</p>}
          {review.comment && (
            <p className="mt-1 line-clamp-2-safe text-sm text-muted">{review.comment}</p>
          )}
          <p className="mt-2 text-xs text-muted">Posted {formatDate(review.created_at)}</p>
        </div>
      </Modal>
    </motion.article>
  );
}

export default ReviewItem;
