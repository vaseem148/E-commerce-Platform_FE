import { EyeOff, Sparkles, Star } from 'lucide-react';
import { Badge, Card, PriceTag } from '@/components/ui';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { StockBadge } from './StockBadge';
import { cn } from '@/lib/utils';

export interface ProductPreviewCardProps {
  name: string;
  brand: string;
  categoryName: string;
  price: number;
  compareAt: number | null;
  image: string | undefined;
  tags: string[];
  isFeatured: boolean;
  isActive: boolean;
  stock: number;
  className?: string;
}

/**
 * Storefront-accurate rendering of the product being edited, so the shape of
 * the listing is visible before anything is saved.
 */
export function ProductPreviewCard({
  name,
  brand,
  categoryName,
  price,
  compareAt,
  image,
  tags,
  isFeatured,
  isActive,
  stock,
  className,
}: ProductPreviewCardProps) {
  const hasDiscount = compareAt !== null && compareAt > price;

  return (
    <Card className={cn('overflow-hidden', className)}>
      <div className="relative">
        <ImageWithFallback
          src={image}
          alt={name ? `Preview of ${name}` : 'Product image preview'}
          wrapperClassName="aspect-square w-full"
        />

        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {isFeatured && (
            <Badge variant="accent">
              <Sparkles aria-hidden="true" />
              Featured
            </Badge>
          )}
          {hasDiscount && <Badge variant="success">Sale</Badge>}
          {!isActive && (
            <Badge variant="default">
              <EyeOff aria-hidden="true" />
              Hidden
            </Badge>
          )}
        </div>
      </div>

      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-muted">
            {brand.trim() || 'Brand'}
          </p>
          <p className="shrink-0 truncate text-xs text-muted">{categoryName || 'Uncategorised'}</p>
        </div>

        <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug text-text">
          {name.trim() || 'Untitled product'}
        </h3>

        <div className="flex items-center gap-1.5 text-xs text-muted">
          <Star aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
          <span>New listing - no reviews yet</span>
        </div>

        <PriceTag price={price} compareAt={compareAt} size="md" />

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <StockBadge stock={stock} />
        </div>

        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5 pt-1">
            {tags.slice(0, 6).map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-surface-2 px-2.5 py-1 text-[0.6875rem] font-medium text-muted"
              >
                #{tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

export default ProductPreviewCard;
