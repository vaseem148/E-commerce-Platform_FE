import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { AUTH_STORAGE_KEY } from '@/lib/constants';
import { readStorage, removeStorage } from '@/lib/utils';

/**
 * Shared axios instance. The Vite dev server proxies /api to the FastAPI
 * backend on :8000, so a relative base URL works in dev and in production
 * behind the same origin.
 */
export const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

/* ------------------------------------------------------------------ */
/* Token plumbing                                                      */
/* ------------------------------------------------------------------ */

let authToken: string | null = null;

/** Read the token out of the persisted zustand auth store. */
function tokenFromStorage(): string | null {
  const raw = readStorage(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { state?: { token?: string | null } };
    return parsed.state?.token ?? null;
  } catch {
    return null;
  }
}

/** Called by the auth store whenever the session changes. */
export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  if (authToken) return authToken;
  authToken = tokenFromStorage();
  return authToken;
}

/* ------------------------------------------------------------------ */
/* Unauthorized handling                                               */
/* ------------------------------------------------------------------ */

type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | null = null;

/** The auth store registers a logout callback here at startup. */
export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorized = handler;
}

/** Endpoints where a 401 is an expected, in-page error (bad credentials). */
const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/change-password'];

function isAuthEndpoint(url: string | undefined): boolean {
  if (!url) return false;
  return AUTH_ENDPOINTS.some((path) => url.includes(path));
}

/* ------------------------------------------------------------------ */
/* Interceptors                                                        */
/* ------------------------------------------------------------------ */

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAuthToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url;

    if (status === 401 && !isAuthEndpoint(url)) {
      authToken = null;
      removeStorage(AUTH_STORAGE_KEY);
      onUnauthorized?.();

      if (typeof window !== 'undefined') {
        const { pathname, search } = window.location;
        const onAuthPage = pathname === '/login' || pathname === '/register';
        if (!onAuthPage) {
          const redirect = encodeURIComponent(`${pathname}${search}`);
          window.location.assign(`/login?redirect=${redirect}`);
        }
      }
    }

    return Promise.reject(error);
  },
);

/* ------------------------------------------------------------------ */
/* Error messages                                                      */
/* ------------------------------------------------------------------ */

interface DetailShape {
  detail?: unknown;
  message?: unknown;
}

/**
 * FastAPI returns `{ detail: string }` for handled errors and
 * `{ detail: [{ loc, msg, type }] }` for validation failures. Normalise both,
 * plus network/timeout errors, into one readable sentence.
 */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (!error) return fallback;

  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<DetailShape>;

    if (err.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.';
    }

    if (!err.response) {
      return 'Cannot reach the server. Check your connection and try again.';
    }

    const detail = err.response.data?.detail;

    if (typeof detail === 'string' && detail.trim()) return detail;

    if (Array.isArray(detail)) {
      const messages = detail
        .map((entry) => {
          if (typeof entry === 'string') return entry;
          if (entry && typeof entry === 'object' && 'msg' in entry) {
            return String((entry as { msg: unknown }).msg);
          }
          return '';
        })
        .filter(Boolean);
      if (messages.length) return messages.join(' ');
    }

    const message = err.response.data?.message;
    if (typeof message === 'string' && message.trim()) return message;

    switch (err.response.status) {
      case 400:
        return 'That request was not valid.';
      case 401:
        return 'Please sign in to continue.';
      case 403:
        return 'You do not have permission to do that.';
      case 404:
        return 'We could not find what you were looking for.';
      case 409:
        return 'That conflicts with something that already exists.';
      case 422:
        return 'Please check the highlighted fields and try again.';
      case 429:
        return 'Too many requests. Please slow down and try again.';
      default:
        return err.response.status >= 500
          ? 'The server ran into a problem. Please try again shortly.'
          : fallback;
    }
  }

  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error.trim()) return error;

  return fallback;
}

export default api;
