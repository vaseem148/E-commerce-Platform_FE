import { useEffect, useState, type ImgHTMLAttributes, type SyntheticEvent } from 'react';
import { cn, IMAGE_FALLBACK } from '@/lib/utils';

export interface ImageWithFallbackProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string | undefined | null;
  alt: string;
  /** Wrapper classes; the <img> itself fills the wrapper. */
  wrapperClassName?: string;
  /** Fade in once the bitmap has decoded. */
  fade?: boolean;
  fallbackSrc?: string;
}

/**
 * Lazy-loaded image that degrades to a neutral inline SVG when the remote
 * asset fails, plus a shimmer placeholder while it loads.
 */
export function ImageWithFallback({
  src,
  alt,
  className,
  wrapperClassName,
  fade = true,
  fallbackSrc = IMAGE_FALLBACK,
  loading = 'lazy',
  ...props
}: ImageWithFallbackProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [currentSrc, setCurrentSrc] = useState<string>(src || fallbackSrc);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
    setStatus(src ? 'loading' : 'error');
  }, [src, fallbackSrc]);

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    if (event.currentTarget.src === fallbackSrc) return;
    setCurrentSrc(fallbackSrc);
    setStatus('error');
  };

  return (
    <span className={cn('relative block overflow-hidden bg-surface-2', wrapperClassName)}>
      {status === 'loading' && (
        <span aria-hidden="true" className="skeleton-shimmer absolute inset-0 block" />
      )}
      <img
        src={currentSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={() => setStatus((prev) => (prev === 'error' ? prev : 'loaded'))}
        onError={handleError}
        className={cn(
          'h-full w-full object-cover',
          fade && 'transition-opacity duration-500',
          fade && status === 'loading' ? 'opacity-0' : 'opacity-100',
          className,
        )}
        {...props}
      />
    </span>
  );
}

export default ImageWithFallback;
