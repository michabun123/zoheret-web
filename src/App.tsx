import { Button } from '@mui/material';
import { Suspense, lazy, useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './auth';
import { Layout } from './components/Layout';
import { EmptyState, Loading } from './components/ui';
import { HomePage } from './pages/HomePage';
import type { Role } from './types';

// Loaded on demand, so the first screen opens fast
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const BookingsPage = lazy(() => import('./pages/BookingsPage').then((m) => ({ default: m.BookingsPage })));
const CalendarPage = lazy(() => import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage })));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })));

function Private({ role, children }: { role?: Role; children: ReactNode }) {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

/** The app always opens on the sign-in page: the sign-in is forgotten when the app is closed. */
function Entry() {
  return useAuth().user ? <HomePage /> : <Navigate to="/login" replace />;
}

function NotFound() {
  const { t } = useTranslation();
  return <EmptyState title={t('common.notFound')} action={<Button component={Link} to="/" variant="contained">{t('nav.home')}</Button>} />;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <Layout>
      <Suspense fallback={<Loading />}><Routes>
        <Route path="/" element={<Entry />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
        <Route path="/forgot" element={<AuthPage key="forgot" mode="forgot" />} />
        <Route path="/profile" element={<Private><ProfilePage /></Private>} />
        <Route path="/calendar" element={<Private role="CLEANER"><CalendarPage /></Private>} />
        <Route path="/bookings/:id?" element={<Private><BookingsPage /></Private>} />
        <Route path="/notifications" element={<Private><NotificationsPage /></Private>} />
        <Route path="*" element={<NotFound />} />
      </Routes></Suspense>
    </Layout>
  );
}
