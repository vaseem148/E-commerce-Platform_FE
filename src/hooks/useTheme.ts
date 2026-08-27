import { useEffect } from 'react';
import { applyTheme, useUIStore } from '@/store/ui';
import { readStorage } from '@/lib/utils';
import { UI_STORAGE_KEY } from '@/lib/constants';
import type { Theme } from '@/types';

interface UseThemeResult {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

/**
 * Keeps <html class="dark"> in sync with the UI store and follows the OS
 * preference until the user makes an explicit choice.
 */
export function useTheme(): UseThemeResult {
  const theme = useUIStore((state) => state.theme);
  const setTheme = useUIStore((state) => state.setTheme);
  const toggleTheme = useUIStore((state) => state.toggleTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    let mql: MediaQueryList;
    try {
      mql = window.matchMedia('(prefers-color-scheme: dark)');
    } catch {
      return;
    }

    const handler = (event: MediaQueryListEvent) => {
      // Only follow the system while the user has never chosen a theme.
      if (readStorage(UI_STORAGE_KEY)) return;
      setTheme(event.matches ? 'dark' : 'light');
    };

    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    }

    mql.addListener(handler);
    return () => mql.removeListener(handler);
  }, [setTheme]);

  return { theme, isDark: theme === 'dark', toggleTheme, setTheme };
}

export default useTheme;
