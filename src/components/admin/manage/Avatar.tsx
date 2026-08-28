import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { cn, initials } from '@/lib/utils';

export interface AvatarProps {
  name: string;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-8 w-8 text-[0.6875rem]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-14 w-14 text-base',
};

/**
 * Gradient initials disc, replaced by the customer's picture when they have
 * one. Decorative in both cases - the name is always rendered beside it.
 */
export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  if (src) {
    return (
      <ImageWithFallback
        src={src}
        alt=""
        wrapperClassName={cn('shrink-0 rounded-full ring-1 ring-border', sizes[size], className)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-brand-gradient font-bold text-white',
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export default Avatar;
