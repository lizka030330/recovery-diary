import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { CONSENT_VERSION } from '@r5/shared';
import { useAuth } from './auth';
import { Loading } from '../features/pwa/Loading';

/**
 * Пускає лише власника облікового запису. Без згоди поточної версії — на екран згоди (ФВ-02):
 * після зміни тексту згоди користувач погоджується знову.
 */
export function RequireOwner({
  children,
  allowWithoutConsent = false,
}: {
  children: ReactNode;
  allowWithoutConsent?: boolean;
}) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading center />;
  if (!user || user.isAnonymous) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!allowWithoutConsent && profile?.consent?.version !== CONSENT_VERSION)
    return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}
