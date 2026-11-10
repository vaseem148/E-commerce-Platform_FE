import { create } from 'zustand';
import { isAxiosError } from 'axios';
import { persist, createJSONStorage } from 'zustand/middleware';
import { api, registerUnauthorizedHandler, setAuthToken } from '@/lib/api';
import { AUTH_STORAGE_KEY } from '@/lib/constants';
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
  setUser: (user: User | null) => void;
  hydrate: () => Promise<void>;
}

/** True only when the API itself refused the token. */
function isSessionRejected(error: unknown): boolean {
  if (!isAxiosError(error)) return false;
  const status = error.response?.status;
  return status === 401 || status === 403;
}

/** localStorage wrapper that never throws (private mode, quota, SSR). */
const safeStorage = createJSONStorage(() => ({
  getItem: (name: string) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      /* ignore */
    }
  },
  removeItem: (name: string) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      /* ignore */
    }
  },
}));

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,

      login: async (payload) => {
        const { data } = await api.post<AuthResponse>('/auth/login', payload);
        setAuthToken(data.access_token);
        set({
          user: data.user,
          token: data.access_token,
          isAuthenticated: true,
          isAdmin: data.user.role === 'admin',
        });
        return data.user;
      },

      register: async (payload) => {
        const { data } = await api.post<AuthResponse>('/auth/register', payload);
        setAuthToken(data.access_token);
        set({
          user: data.user,
          token: data.access_token,
          isAuthenticated: true,
          isAdmin: data.user.role === 'admin',
        });
        return data.user;
      },

      logout: () => {
        setAuthToken(null);
        set({ user: null, token: null, isAuthenticated: false, isAdmin: false });
      },

      setUser: (user) =>
        set({
          user,
          isAuthenticated: Boolean(user) && Boolean(get().token),
          isAdmin: user?.role === 'admin',
        }),

      /**
       * Push the persisted token into the axios instance and revalidate the
       * session against /auth/me. A rejected token is dropped silently; a
       * network failure or server error keeps the shopper signed in.
       */
      hydrate: async () => {
        const token = get().token;
        setAuthToken(token);

        if (!token) {
          set({ user: null, isAuthenticated: false, isAdmin: false });
          return;
        }

        try {
          const { data } = await api.get<User>('/auth/me');
          set({ user: data, isAuthenticated: true, isAdmin: data.role === 'admin' });
        } catch (error) {
          if (!isSessionRejected(error)) return;
          setAuthToken(null);
          set({ user: null, token: null, isAuthenticated: false, isAdmin: false });
        }
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: safeStorage,
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        setAuthToken(state.token);
        state.isAuthenticated = Boolean(state.token);
        state.isAdmin = state.user?.role === 'admin';
      },
    },
  ),
);

// A 401 from anywhere in the app tears the session down here.
registerUnauthorizedHandler(() => {
  useAuthStore.getState().logout();
});

/** Non-reactive read, for use outside React. */
export const getAuthSnapshot = () => useAuthStore.getState();
