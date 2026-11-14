import { useEffect } from 'react';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants';

export const DEFAULT_TITLE = `${APP_NAME} - ${APP_TAGLINE}`;

/**
 * Set the browser tab title to "<title> | Nexa" while the page is mounted.
 * Without a title, e.g. while data is loading, the default title is used.
 */
export function useDocumentTitle(title?: string | null): void {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : DEFAULT_TITLE;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
}

export default useDocumentTitle;
