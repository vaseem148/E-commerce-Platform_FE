import { useState, type KeyboardEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { cn } from '@/lib/utils';

export interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  label?: string;
  placeholder?: string;
  max?: number;
  className?: string;
}

/**
 * Chip editor for product tags. Enter or the add button commits a tag,
 * Backspace on an empty field removes the last one.
 */
export function TagInput({
  value,
  onChange,
  label = 'Tags',
  placeholder = 'Add a tag and press Enter',
  max = 12,
  className,
}: TagInputProps) {
  const [draft, setDraft] = useState('');

  const atLimit = value.length >= max;

  const commit = () => {
    const tag = draft.trim().toLowerCase();
    if (!tag || atLimit) return;
    if (value.some((existing) => existing.toLowerCase() === tag)) {
      setDraft('');
      return;
    }
    onChange([...value, tag]);
    setDraft('');
  };

  const remove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      commit();
      return;
    }
    if (event.key === 'Backspace' && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-end gap-2">
        <Input
          label={label}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={atLimit ? `Limit of ${max} tags reached` : placeholder}
          disabled={atLimit}
        />
        <Button
          variant="secondary"
          onClick={commit}
          disabled={atLimit || !draft.trim()}
          leftIcon={<Plus className="h-4 w-4" />}
          className="shrink-0"
        >
          Add
        </Button>
      </div>

      {value.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {value.map((tag, index) => (
            <li key={tag}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 py-1 pl-3 pr-1.5 text-xs font-medium text-brand ring-1 ring-inset ring-brand/20">
                {tag}
                <button
                  type="button"
                  aria-label={`Remove tag ${tag}`}
                  onClick={() => remove(index)}
                  className="grid h-5 w-5 place-items-center rounded-full transition-colors hover:bg-brand/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <X aria-hidden="true" className="h-3 w-3" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-muted">
          No tags yet. Tags power the storefront filters and related products.
        </p>
      )}
    </div>
  );
}

export default TagInput;
