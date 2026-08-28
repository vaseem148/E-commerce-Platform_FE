import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { PenLine, Send } from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { productKeys } from '@/hooks/useProducts';
import { Button, Input, Rating, Textarea } from '@/components/ui';
import type { Review } from '@/types';

export interface ReviewFormProps {
  slug: string;
  /** Called after a review lands, so the panel can jump back to page one. */
  onSubmitted?: () => void;
  className?: string;
}

interface FieldErrors {
  rating?: string;
  title?: string;
  comment?: string;
}

const TITLE_MAX = 200;
const COMMENT_MAX = 4000;

export function ReviewForm({ slug, onSubmitted, className }: ReviewFormProps) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  const mutation = useMutation<Review, unknown, { rating: number; title: string; comment: string }>(
    {
      mutationFn: async (payload) => {
        const { data } = await api.post<Review>(`/products/${slug}/reviews`, payload);
        return data;
      },
      onSuccess: () => {
        toast.success('Thanks - your review is live');
        setRating(0);
        setTitle('');
        setComment('');
        setErrors({});
        void queryClient.invalidateQueries({ queryKey: productKeys.detail(slug) });
        void queryClient.invalidateQueries({ queryKey: [...productKeys.all, 'reviews', slug] });
        onSubmitted?.();
      },
      onError: (error) => {
        toast.error(getErrorMessage(error, 'We could not post that review.'));
      },
    },
  );

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (rating < 1) next.rating = 'Pick a star rating.';
    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) next.title = 'Give your review a short headline (3+ characters).';
    else if (trimmedTitle.length > TITLE_MAX) next.title = `Keep the headline under ${TITLE_MAX} characters.`;
    const trimmedComment = comment.trim();
    if (trimmedComment.length < 10) next.comment = 'Tell us a little more (10+ characters).';
    else if (trimmedComment.length > COMMENT_MAX)
      next.comment = `Keep your review under ${COMMENT_MAX} characters.`;
    return next;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    mutation.mutate({ rating, title: title.trim(), comment: comment.trim() });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Write a review"
      className={className}
    >
      <div className="rounded-2xl border border-border bg-surface-2/50 p-5 sm:p-6">
        <h3 className="flex items-center gap-2 font-display text-base font-semibold text-text">
          <PenLine className="h-4 w-4 text-brand" aria-hidden="true" />
          Write a review
        </h3>
        <p className="mt-1 text-sm text-muted">
          Share how this product worked out for you. One review per customer.
        </p>

        <div className="mt-5 flex flex-col gap-4">
          <div>
            <span className="mb-1.5 block text-sm font-medium text-text">
              Your rating<span className="ml-0.5 text-danger">*</span>
            </span>
            <Rating
              value={rating}
              interactive
              size="lg"
              showValue={rating > 0}
              onChange={(value) => {
                setRating(value);
                setErrors((prev) => ({ ...prev, rating: undefined }));
              }}
            />
            {errors.rating && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
                {errors.rating}
              </p>
            )}
          </div>

          <Input
            label="Headline"
            required
            value={title}
            maxLength={TITLE_MAX}
            placeholder="Sums up your experience in a line"
            error={errors.title}
            onChange={(event) => {
              setTitle(event.target.value);
              setErrors((prev) => ({ ...prev, title: undefined }));
            }}
          />

          <Textarea
            label="Your review"
            required
            rows={5}
            value={comment}
            maxLength={COMMENT_MAX}
            placeholder="What did you like? What could be better?"
            error={errors.comment}
            onChange={(event) => {
              setComment(event.target.value);
              setErrors((prev) => ({ ...prev, comment: undefined }));
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              {comment.trim().length}/{COMMENT_MAX} characters
            </p>
            <Button
              type="submit"
              loading={mutation.isPending}
              leftIcon={<Send className="h-4 w-4" />}
            >
              Post review
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}

export default ReviewForm;
