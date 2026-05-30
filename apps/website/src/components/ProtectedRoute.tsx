import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth, type UserRole } from '../lib/auth';

interface ProtectedRouteProps {
  children: ReactNode;
  role?: UserRole;
}

export function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  const { session, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald/30 border-t-emerald" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/giris" state={{ from: location.pathname }} replace />;
  }

  if (role && profile && profile.role !== role) {
    // Yanlış rol: kullanıcıyı kendi ana ekranına yönlendir.
    const home = profile.role === 'provider' ? '/saglayici/isler' : '/siparislerim';
    return <Navigate to={home} replace />;
  }

  return <>{children}</>;
}
