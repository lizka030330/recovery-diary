import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../../app/auth';
import { Loading } from '../pwa/Loading';

/** Якщо людина вже увійшла — одразу далі (на сторінку, з якої її перенаправили, або на «Головну»). */
export function RedirectIfSignedIn({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading center />;
  if (user && !user.isAnonymous) {
    const from = (location.state as { from?: string } | null)?.from ?? '/';
    return <Navigate to={from} replace />;
  }
  return <>{children}</>;
}
