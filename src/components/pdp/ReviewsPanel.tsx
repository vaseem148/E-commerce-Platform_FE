import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { LogIn, MessageSquare, Star } from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import { formatCompact, formatRating } from '@/lib/format';
import { productKeys, useProductReviews } from '@/hooks/useProducts';
import { useAuthStore } from '@/store/auth';
import { EmptyState, Pagination, Rating, Skeleton } from '@/components/ui';
import { ErrorState } from '@/components/common/ErrorState';
import { ReviewItem } from './ReviewItem';
import { ReviewForm } from './ReviewForm';
import type { ProductDetail } from '@/types';

export interface ReviewsPanelProps {
  product: ProductDetail;
  className?: string;
}

const REVIEWS_PER_PAGE = 5;
const STARS = [5, 4, 3, 2, 1];

function ReviewsSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div className="flex items-start gap-4">
            <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3.5 w-2/3" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReviewsPanel({ product, className }: ReviewsPanelProps) {
  const [page, setPage] = useState(1);
  const location = useLocation();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const { data, isPending, isError, error, refetch, isFetching } = useProductReviews(
    product.slug,
    page,
    REVIEWS_PER_PAGE,
  );

  const deleteMutation = useMutation<number, unknown, number>({
    mutationFn: async (reviewId) => {
      await api.delete(`/reviews/${reviewId}`);
      return reviewId;
    },
    onSuccess: () => {
      toast.success('Your review was deleted');
      void queryClient.invalidateQueries({ queryKey: productKeys.detail(product.slug) });
      void queryClient.invalidateQueries({
        queryKey: [...productKeys.all, 'reviews', product.slug],
      });
    },
    onError: (mutationError) => {
      toast.error(getErrorMessage(mutationError, 'We could not delete that review.'));
    },
  });

  const summary = data?.summary;
  const average = summary?.average ?? product.rating;
  const total = summary?.count ?? product.review_count;
  const breakdown = summary?.breakdown ?? product.rating_breakdown;
  const reviews = data?.items ?? [];
  const ownsAReviewOnPage = reviews.some((review) => review.user.id === user?.id);
  const redirect = encodeURIComponent(`${location.pathname}${location.search}`);

  return (
    <div className={cn('flex flex-col gap-8 lg:flex-row lg:gap-10', className)}>
      {/* Summary */}
      <aside className="lg:w-72 lg:shrink-0" aria-label="Rating summary">
        <div className="rounded-2xl border border-border bg-surface-2/50 p-5">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold tracking-tight text-text">
              {formatRating(average)}
            </span>
            <span className="text-sm text-muted">out of 5</span>
          </div>

          <div className="mt-2">
            <Rating value={average} size="md" />
          </div>

          <p className="mt-1.5 text-sm text-muted">
            Based on {formatCompact(total)} {total === 1 ? 'review' : 'reviews'}
          </p>

          <ul className="mt-5 flex flex-col gap-2">
            {STARS.map((star) => {
              const count = breakdown[String(star)] ?? 0;
              const percent = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <li key={star} className="flex items-center gap-2.5 text-xs">
                  <span className="flex w-10 shrink-0 items-center gap-1 font-medium text-muted">
                    {star}
                    <Star className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
                  </span>
                  <span
                    role="img"
                    aria-label={`${star} star: ${count} of ${total} reviews (${percent} percent)`}
                    className="h-2 flex-1 overflow-hidden rounded-full bg-border/70"
                  >
                    <span
                      className="block h-full rounded-full bg-accent transition-[width] duration-500 ease-spring"
                      style={{ width: `${percent}%` }}
                    />
                  </span>
                  <span className="w-8 shrink-0 text-right tabular-nums text-muted">{count}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* Form + list */}
      <div className="min-w-0 flex-1 space-y-6">
        {isAuthenticated ? (
          ownsAReviewOnPage ? (
            <p className="rounded-2xl border border-border bg-surface-2/50 px-5 py-4 text-sm text-muted">
              You have already reviewed this product. Thanks for the feedback.
            </p>
          ) : (
            <ReviewForm slug={product.slug} onSubmitted={() => setPage(1)} />
          )
        ) : (
          <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-border bg-surface-2/40 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="font-display text-base font-semibold text-text">
                Bought this? Tell us what you think
              </h3>
              <p className="mt-1 text-sm text-muted">
                Sign in to rate {product.name} and help other shoppers decide.
              </p>
            </div>
            <Link
              to={`/login?redirect=${redirect}`}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 text-sm font-medium text-text transition-all duration-200 ease-spring hover:border-brand/60 hover:bg-brand/5 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Sign in to review
            </Link>
          </div>
        )}

        {isPending ? (
          <ReviewsSkeleton />
        ) : isError ? (
          <ErrorState
            title="Reviews did not load"
            error={error}
            onRetry={() => void refetch()}
            compact
          />
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={<MessageSquare />}
            title="No reviews yet"
            description={
              isAuthenticated
                ? 'Be the first to review this product - your notes help everyone.'
                : 'Be the first to review this product once you sign in.'
            }
          />
        ) : (
          <>
            <div
              className={cn(
                'flex flex-col gap-3 transition-opacity duration-200',
                isFetching && 'opacity-60',
              )}
            >
              {reviews.map((review, index) => (
                <ReviewItem
                  key={review.id}
                  review={review}
                  index={index}
                  isOwn={review.user.id === user?.id}
                  canDelete={review.user.id === user?.id}
                  deleting={deleteMutation.isPending && deleteMutation.variables === review.id}
                  onDelete={(reviewId) => deleteMutation.mutate(reviewId)}
                />
              ))}
            </div>

            <Pagination page={data?.page ?? page} pages={data?.pages ?? 1} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}

export default ReviewsPanel;
