import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui';
import { cn } from '@/lib/utils';

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Accessible name; also used as the visually hidden label. */
  label: string;
  className?: string;
  id?: string;
}

/**
 * Search box for the admin toolbars. The parent debounces the value, so this
 * stays a fully controlled, always-responsive input.
 */
export function SearchField({
  value,
  onChange,
  placeholder = 'Search...',
  label,
  className,
  id,
}: SearchFieldProps) {
  return (
    <div className={cn('relative w-full', className)}>
      <Input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        leftIcon={<Search />}
        className={value ? 'pr-10' : undefined}
      />

      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export default SearchField;
