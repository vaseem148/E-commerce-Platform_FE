import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, CornerDownLeft, Clock, TrendingUp, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Backdrop, useEscapeKey, useLockBodyScroll } from '@/components/ui/Overlay';
import { IconButton } from '@/components/ui';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { api } from '@/lib/api';
import type { ProductListResponse } from '@/types';
import { useDebounce } from '@/hooks/useDebounce';
import { useUIStore } from '@/store/ui';
import { formatPrice } from '@/lib/format';
import { cn, readStorage, writeStorage } from '@/lib/utils';
import { RECENT_SEARCH_KEY } from '@/lib/constants';

const TRENDING = ['Headphones', 'Sneakers', 'Coffee maker', 'Backpack', 'Smart watch'];
const MAX_RECENT = 5;

function loadRecent(): string[] {
  const raw = readStorage(RECENT_SEARCH_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function saveRecent(term: string): string[] {
  const next = [term, ...loadRecent().filter((item) => item !== term)].slice(0, MAX_RECENT);
  writeStorage(RECENT_SEARCH_KEY, JSON.stringify(next));
  return next;
}

/**
 * Command-palette style product search. Opens with the navbar trigger or
 * Cmd/Ctrl+K, debounces the query, and is fully keyboard navigable.
 */
export function SearchDialog() {
  const open = useUIStore((state) => state.searchOpen);
  const setOpen = useUIStore((state) => state.setSearchOpen);

  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [term, setTerm] = useState('');
  const [highlight, setHighlight] = useState(0);
  const [recent, setRecent] = useState<string[]>(() => loadRecent());

  const debounced = useDebounce(term.trim(), 300);
  const hasQuery = debounced.length >= 2;

  const { data, isFetching } = useQuery({
    queryKey: ['products', 'search', debounced],
    queryFn: async () => {
      const { data: payload } = await api.get<ProductListResponse>(
        `/products?search=${encodeURIComponent(debounced)}&page=1&page_size=6`,
      );
      return payload;
    },
    enabled: open && hasQuery,
    staleTime: 60 * 1000,
  });

  const results = useMemo(() => (hasQuery ? (data?.items ?? []) : []), [hasQuery, data]);

  const close = useCallback(() => setOpen(false), [setOpen]);

  useLockBodyScroll(open);
  useEscapeKey(open, close);

  // Global Cmd/Ctrl+K shortcut.
  useEffect(() => {
    const handler = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(!useUIStore.getState().searchOpen);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setOpen]);

  useEffect(() => {
    if (open) {
      setHighlight(0);
      setRecent(loadRecent());
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setTerm('');
    }
  }, [open]);

  useEffect(() => {
    setHighlight(0);
  }, [debounced]);

  const goToSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setRecent(saveRecent(trimmed));
    close();
    navigate(`/shop?search=${encodeURIComponent(trimmed)}`);
  };

  const goToProduct = (slug: string, name: string) => {
    setRecent(saveRecent(name));
    close();
    navigate(`/product/${slug}`);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlight((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlight((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const selected = results[highlight];
      if (selected) goToProduct(selected.slug, selected.name);
      else goToSearch(term);
    }
  };

  useEffect(() => {
    const node = listRef.current?.children[highlight] as HTMLElement | undefined;
    node?.scrollIntoView({ block: 'nearest' });
  }, [highlight]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] overflow-y-auto">
          <Backdrop onClick={close} />

          <div className="relative z-[60] flex min-h-full items-start justify-center px-4 pb-10 pt-[10vh]">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Search products"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onKeyDown={handleKeyDown}
              className="w-full max-w-2xl overflow-hidden rounded-3xl border border-border bg-surface shadow-lift"
            >
              <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="search"
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="Search for products, brands and more..."
                  aria-label="Search products"
                  className="h-10 w-full bg-transparent text-base text-text outline-none placeholder:text-muted/70"
                />
                {isFetching && hasQuery && (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted" aria-hidden="true" />
                )}
                <IconButton label="Close search" size="sm" onClick={close}>
                  <X />
                </IconButton>
              </div>

              <div className="max-h-[55vh] overflow-y-auto">
                {!hasQuery && (
                  <div className="space-y-6 px-4 py-5">
                    {recent.length > 0 && (
                      <section>
                        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          Recent searches
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {recent.map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => goToSearch(item)}
                              className="rounded-full border border-border bg-surface-2 px-3 py-1.5 text-sm text-text transition-colors hover:border-brand/50 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      </section>
                    )}

                    <section>
                      <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                        <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                        Trending right now
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {TRENDING.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => goToSearch(item)}
                            className="rounded-full border border-border px-3 py-1.5 text-sm text-muted transition-colors hover:border-brand/50 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </section>
                  </div>
                )}

                {hasQuery && results.length === 0 && !isFetching && (
                  <div className="px-4 py-10 text-center">
                    <p className="font-display text-base font-semibold text-text">
                      No matches for &ldquo;{debounced}&rdquo;
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      Try a different spelling, or browse the full catalogue.
                    </p>
                    <button
                      type="button"
                      onClick={() => goToSearch(debounced)}
                      className="mt-4 text-sm font-semibold text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      Search the shop instead
                    </button>
                  </div>
                )}

                {hasQuery && results.length > 0 && (
                  <ul ref={listRef} role="listbox" aria-label="Search results" className="py-2">
                    {results.map((product, index) => (
                      <li key={product.id} role="option" aria-selected={index === highlight}>
                        <button
                          type="button"
                          onMouseEnter={() => setHighlight(index)}
                          onClick={() => goToProduct(product.slug, product.name)}
                          className={cn(
                            'flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors',
                            index === highlight ? 'bg-surface-2' : 'hover:bg-surface-2/60',
                          )}
                        >
                          <ImageWithFallback
                            src={product.images[0]}
                            alt={product.name}
                            wrapperClassName="h-12 w-12 shrink-0 rounded-lg border border-border"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-text">
                              {product.name}
                            </span>
                            <span className="block truncate text-xs text-muted">
                              {product.brand} &middot; {product.category.name}
                            </span>
                          </span>
                          <span className="shrink-0 text-sm font-semibold text-text">
                            {formatPrice(product.price)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-border bg-surface-2/60 px-4 py-2.5 text-[0.6875rem] text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-sans">
                    Esc
                  </kbd>
                  to close
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-sans">
                    &uarr;
                  </kbd>
                  <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-sans">
                    &darr;
                  </kbd>
                  to navigate
                  <CornerDownLeft className="ml-1 h-3 w-3" aria-hidden="true" />
                  to open
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export default SearchDialog;
