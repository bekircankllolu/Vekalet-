import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { readPendingOrder } from '../lib/order';

// Giriş/kayıt sonrası kullanıcıyı rolüne (ve bekleyen talebine) göre yönlendirir.
export function Panel() {
  const { profile, loading } = useAuth();

  if (loading || !profile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald/30 border-t-emerald" />
      </div>
    );
  }

  if (profile.role === 'provider') {
    return <Navigate to="/saglayici/isler" replace />;
  }

  if (readPendingOrder()) {
    return <Navigate to="/talep-tamamla" replace />;
  }

  return <Navigate to="/siparislerim" replace />;
}
