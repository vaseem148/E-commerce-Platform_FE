import { ImagePlus, Sparkles, Trash2 } from 'lucide-react';
import { Button, IconButton, Input } from '@/components/ui';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { cn } from '@/lib/utils';

export interface ImageUrlEditorProps {
  value: string[];
  onChange: (images: string[]) => void;
  /** Product name, used to label the previews. */
  productName: string;
  /** Generates a stock image URL for the "suggest" button. */
  onSuggest?: () => string;
  max?: number;
  error?: string;
  className?: string;
}

/**
 * Up to `max` image URLs with add / remove controls and a live preview grid.
 * The first image is the one the storefront shows on the product card.
 */
export function ImageUrlEditor({
  value,
  onChange,
  productName,
  onSuggest,
  max = 5,
  error,
  className,
}: ImageUrlEditorProps) {
  const rows = value.length > 0 ? value : [''];
  const atLimit = rows.length >= max;

  const setAt = (index: number, next: string) => {
    const copy = [...rows];
    copy[index] = next;
    onChange(copy);
  };

  const addRow = () => {
    if (atLimit) return;
    onChange([...rows, '']);
  };

  const removeRow = (index: number) => {
    const copy = rows.filter((_, i) => i !== index);
    onChange(copy.length > 0 ? copy : ['']);
  };

  const previews = rows.map((url) => url.trim()).filter(Boolean);

  return (
    <div className={cn('space-y-4', className)}>
      <ul className="space-y-3">
        {rows.map((url, index) => (
          <li key={index} className="flex items-start gap-2">
            <Input
              label={index === 0 ? 'Primary image URL' : `Image URL ${index + 1}`}
              value={url}
              onChange={(event) => setAt(index, event.target.value)}
              placeholder="https://images.example.com/photo.jpg"
              inputMode="url"
              error={index === 0 ? error : undefined}
            />
            <IconButton
              label={`Remove image ${index + 1}`}
              variant="outline"
              onClick={() => removeRow(index)}
              disabled={rows.length === 1 && !url.trim()}
              className="mt-[1.85rem] shrink-0"
            >
              <Trash2 />
            </IconButton>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={addRow}
          disabled={atLimit}
          leftIcon={<ImagePlus className="h-4 w-4" />}
        >
          {atLimit ? `Limit of ${max} images` : 'Add another image'}
        </Button>

        {onSuggest && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (atLimit) return;
              const kept = rows.filter((row) => row.trim());
              onChange([...kept, onSuggest()]);
            }}
            disabled={atLimit}
            leftIcon={<Sparkles className="h-4 w-4" />}
          >
            Suggest a stock photo
          </Button>
        )}
      </div>

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
          Preview ({previews.length}/{max})
        </p>

        {previews.length > 0 ? (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {previews.map((url, index) => (
              <li key={`${url}-${index}`} className="relative">
                <ImageWithFallback
                  src={url}
                  alt={`${productName || 'Product'} image ${index + 1}`}
                  wrapperClassName="aspect-square w-full rounded-xl border border-border"
                />
                {index === 0 && (
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-brand px-2 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide text-white">
                    Main
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-border bg-surface-2/40 px-4 py-6 text-center text-xs text-muted">
            Add at least one image URL to see a preview.
          </p>
        )}
      </div>
    </div>
  );
}

export default ImageUrlEditor;
