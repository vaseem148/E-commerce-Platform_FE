import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';
import { useAuthStore } from '@/store/auth';
import { applyTheme, useUIStore } from '@/store/ui';

/* Theme before first paint (index.html also stamps the class to avoid a flash). */
applyTheme(useUIStore.getState().theme);

/* Revalidate any persisted session against the API. */
void useAuthStore.getState().hydrate();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root was not found in index.html');

createRoot(container).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <Toaster
          position="bottom-right"
          gutter={10}
          toastOptions={{
            duration: 3500,
            style: {
              background: 'rgb(var(--surface))',
              color: 'rgb(var(--text))',
              border: '1px solid rgb(var(--border))',
              borderRadius: '1rem',
              boxShadow: '0 2px 4px rgb(0 0 0 / 0.05), 0 20px 40px -12px rgb(0 0 0 / 0.18)',
              fontSize: '0.875rem',
              fontWeight: 500,
              padding: '0.75rem 1rem',
              maxWidth: '22rem',
            },
            success: {
              iconTheme: {
                primary: 'rgb(var(--success))',
                secondary: 'rgb(var(--surface))',
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: 'rgb(var(--danger))',
                secondary: 'rgb(var(--surface))',
              },
            },
            loading: {
              iconTheme: {
                primary: 'rgb(var(--brand))',
                secondary: 'rgb(var(--surface))',
              },
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
