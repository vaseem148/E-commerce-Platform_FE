import { useEffect, useState } from 'react';

/** Subscribe to a CSS media query. Safe when matchMedia is unavailable. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia(query).matches
        : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    let mql: MediaQueryList;
    try {
      mql = window.matchMedia(query);
    } catch {
      return;
    }

    const handler = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(mql.matches);

    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    }

    mql.addListener(handler);
    return () => mql.removeListener(handler);
  }, [query]);

  return matches;
}

/** Common breakpoint helpers (Tailwind defaults). */
export const useIsMobile = (): boolean => useMediaQuery('(max-width: 767px)');
export const useIsDesktop = (): boolean => useMediaQuery('(min-width: 1024px)');
export const useReducedMotion = (): boolean =>
  useMediaQuery('(prefers-reduced-motion: reduce)');

export default useMediaQuery;
