import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { ChevronLeft, ChevronRight, Maximize2, ZoomIn } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Badge, IconButton, Modal } from '@/components/ui';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { useReducedMotion } from '@/hooks/useMediaQuery';

export interface ProductGalleryProps {
  images: string[];
  name: string;
  /** Shown as a corner chip when greater than zero. */
  discountPercent?: number;
  outOfStock?: boolean;
  className?: string;
}

const ZOOM_SCALE = 1.9;

/**
 * Large main image with hover zoom, a thumbnail rail (vertical from lg, a
 * horizontal strip below it) driven by the arrow keys, and a lightbox modal.
 */
export function ProductGallery({
  images,
  name,
  discountPercent = 0,
  outOfStock = false,
  className,
}: ProductGalleryProps) {
  const gallery = useMemo(() => (images.length > 0 ? images : ['']), [images]);
  const [index, setIndex] = useState(0);
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setIndex(0);
    setOrigin(null);
  }, [images]);

  const go = useCallback(
    (next: number, focusThumb = false) => {
      const total = gallery.length;
      const wrapped = ((next % total) + total) % total;
      setIndex(wrapped);
      if (focusThumb) thumbRefs.current[wrapped]?.focus();
    },
    [gallery.length],
  );

  /* Arrow keys drive the rail in both orientations. */
  const handleRailKeys = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const { key } = event;
    if (key === 'ArrowRight' || key === 'ArrowDown') {
      event.preventDefault();
      go(index + 1, true);
    } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
      event.preventDefault();
      go(index - 1, true);
    } else if (key === 'Home') {
      event.preventDefault();
      go(0, true);
    } else if (key === 'End') {
      event.preventDefault();
      go(gallery.length - 1, true);
    }
  };

  const handleZoomMove = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x, y });
  };

  /* Left/right arrows also page through the lightbox. */
  useEffect(() => {
    if (!lightboxOpen) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        go(index + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        go(index - 1);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightboxOpen, index, go]);

  const current = gallery[index] ?? '';
  const multiple = gallery.length > 1;

  return (
    <div className={cn('flex flex-col-reverse gap-4 lg:flex-row lg:gap-5', className)}>
      {multiple && (
        <div
          role="tablist"
          aria-label={`${name} images`}
          onKeyDown={handleRailKeys}
          className="no-scrollbar flex shrink-0 gap-3 overflow-x-auto pb-1 lg:max-h-[34rem] lg:flex-col lg:overflow-x-visible lg:overflow-y-auto lg:pb-0 lg:pr-1"
        >
          {gallery.map((src, i) => {
            const selected = i === index;
            return (
              <button
                key={`thumb-${i}`}
                ref={(node) => {
                  thumbRefs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={`gallery-thumb-${i}`}
                aria-selected={selected}
                aria-controls="gallery-main"
                aria-label={`Show image ${i + 1} of ${gallery.length}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => go(i)}
                className={cn(
                  'relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 ease-spring sm:h-[4.5rem] sm:w-[4.5rem]',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
                  selected
                    ? 'border-brand shadow-glow'
                    : 'border-border opacity-70 hover:border-brand/50 hover:opacity-100',
                )}
              >
                <ImageWithFallback
                  src={src}
                  alt=""
                  aria-hidden="true"
                  wrapperClassName="h-full w-full"
                  fade={false}
                />
              </button>
            );
          })}
        </div>
      )}

      <div
        className="relative min-w-0 flex-1"
        id="gallery-main"
        role={multiple ? 'tabpanel' : undefined}
        aria-labelledby={multiple ? `gallery-thumb-${index}` : undefined}
      >
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          onMouseMove={handleZoomMove}
          onMouseLeave={() => setOrigin(null)}
          aria-label={`${name}. Open image ${index + 1} full screen`}
          className={cn(
            'group relative block w-full overflow-hidden rounded-3xl border border-border bg-surface-2',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
          )}
        >
          <ImageWithFallback
            src={current}
            alt={`${name} - view ${index + 1} of ${gallery.length}`}
            loading="eager"
            wrapperClassName="aspect-square w-full"
            className="transition-transform duration-300 ease-out"
            style={{
              transform: origin ? `scale(${ZOOM_SCALE})` : 'scale(1)',
              transformOrigin: origin ? `${origin.x}% ${origin.y}%` : 'center',
            }}
          />

          <span className="pointer-events-none absolute left-4 top-4 flex flex-col items-start gap-2">
            {discountPercent > 0 && (
              <Badge variant="success" size="md">
                {discountPercent}% off
              </Badge>
            )}
            {outOfStock && (
              <Badge variant="danger" size="md">
                Out of stock
              </Badge>
            )}
          </span>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 right-4 hidden items-center gap-1.5 rounded-full bg-surface/85 px-3 py-1.5 text-xs font-medium text-muted opacity-0 shadow-soft backdrop-blur transition-opacity duration-200 group-hover:opacity-100 sm:inline-flex"
          >
            <ZoomIn className="h-3.5 w-3.5" />
            Hover to zoom, click to expand
          </span>
        </button>

        {multiple && (
          <>
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
              <IconButton
                label="Previous image"
                variant="outline"
                onClick={() => go(index - 1)}
                className="border-border/70 bg-surface/85 shadow-soft backdrop-blur"
              >
                <ChevronLeft />
              </IconButton>
            </div>
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <IconButton
                label="Next image"
                variant="outline"
                onClick={() => go(index + 1)}
                className="border-border/70 bg-surface/85 shadow-soft backdrop-blur"
              >
                <ChevronRight />
              </IconButton>
            </div>
          </>
        )}

        <div className="absolute right-3 top-3 sm:hidden">
          <IconButton
            label="Open image full screen"
            variant="outline"
            size="sm"
            onClick={() => setLightboxOpen(true)}
            className="border-border/70 bg-surface/85 shadow-soft backdrop-blur"
          >
            <Maximize2 />
          </IconButton>
        </div>
      </div>

      <Modal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={name}
        description={`Image ${index + 1} of ${gallery.length}`}
        size="xl"
      >
        <div className="flex flex-col gap-4">
          <div className="relative">
            <motion.div
              key={index}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <ImageWithFallback
                src={current}
                alt={`${name} - view ${index + 1} of ${gallery.length}, enlarged`}
                loading="eager"
                wrapperClassName="mx-auto aspect-square w-full max-w-xl rounded-2xl border border-border"
                className="object-contain"
              />
            </motion.div>

            {multiple && (
              <>
                <div className="absolute left-2 top-1/2 -translate-y-1/2">
                  <IconButton
                    label="Previous image"
                    variant="outline"
                    onClick={() => go(index - 1)}
                    className="bg-surface/90 shadow-soft backdrop-blur"
                  >
                    <ChevronLeft />
                  </IconButton>
                </div>
                <div className="absolute right-2 top-1/2 -translate-y-1/2">
                  <IconButton
                    label="Next image"
                    variant="outline"
                    onClick={() => go(index + 1)}
                    className="bg-surface/90 shadow-soft backdrop-blur"
                  >
                    <ChevronRight />
                  </IconButton>
                </div>
              </>
            )}
          </div>

          {multiple && (
            <div className="no-scrollbar flex justify-center gap-2 overflow-x-auto">
              {gallery.map((src, i) => (
                <button
                  key={`lightbox-thumb-${i}`}
                  type="button"
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === index ? 'true' : undefined}
                  onClick={() => go(i)}
                  className={cn(
                    'h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
                    i === index ? 'border-brand' : 'border-border opacity-70 hover:opacity-100',
                  )}
                >
                  <ImageWithFallback
                    src={src}
                    alt=""
                    aria-hidden="true"
                    wrapperClassName="h-full w-full"
                    fade={false}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default ProductGallery;
