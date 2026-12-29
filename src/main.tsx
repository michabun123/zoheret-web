import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import { ApiError } from './api';
import App from './App';
import { AuthProvider } from './auth';
import { ToastProvider } from './components/Toast';
import './i18n';
import { AppTheme } from './theme';

registerSW({
  immediate: true,
  onRegisteredSW(_url, registration) {
    // An installed app can stay open for days, so look for a new version whenever it comes back
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && navigator.onLine) registration?.update().catch(() => {});
    });
  },
});

const queries = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      // Without a connection, say so instead of waiting silently
      networkMode: 'always',
      retry: (count, error) => count < 2 && (!(error instanceof ApiError) || error.status === 0 || error.status >= 500),
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queries}>
      <AuthProvider>
        <AppTheme>
          <ToastProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </ToastProvider>
        </AppTheme>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
