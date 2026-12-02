import { Suspense, useEffect, type FC, type ReactNode } from 'react';
import { BrowserRouter, useLocation, useRoutes } from 'react-router-dom';
import routes from './routes/Index';
import ErrorBoundary from './components/ErrorBoundary';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { LanguageProvider } from './context/LanguageContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import ScrollToTop from './components/ScrollToTop';
import RouteAwareFallback from './components/ui/RouteAwareFallback';
import { initAnalytics, trackPageView } from './utils/analytics';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

initAnalytics();

const AppProviders: FC<{ children: ReactNode }> = ({ children }) => (
  <AuthProvider>
    <AdminAuthProvider>
      <SocketProvider>
        <NotificationProvider>
          <CurrencyProvider>
            <LanguageProvider>{children}</LanguageProvider>
          </CurrencyProvider>
        </NotificationProvider>
      </SocketProvider>
    </AdminAuthProvider>
  </AuthProvider>
);

/** Fires a GA4 page_view on every SPA route change (no-op when GA is not configured). */
const RouteAnalytics = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);
  return null;
};

const AppRoutes = () => {
  const element = useRoutes(routes);
  return <Suspense fallback={<RouteAwareFallback />}>{element}</Suspense>;
};

const App = () => {
  const appContent = (
    <AppProviders>
      <ErrorBoundary>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
        <AppRoutes />
      </ErrorBoundary>
    </AppProviders>
  );

  return (
    <BrowserRouter>
      <RouteAnalytics />
      <ScrollToTop />
      {GOOGLE_CLIENT_ID ? (
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
          {appContent}
        </GoogleOAuthProvider>
      ) : (
        appContent
      )}
    </BrowserRouter>
  );
};

export default App;
