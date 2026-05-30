import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getServices } from '../lib/api';
import { clearPendingOrder, readPendingOrder, submitPendingOrder } from '../lib/order';

// Auth sonrası: saklanan talebi gerçek siparişe çevirip ödemeye yönlendirir.
export function CompleteOrder() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    const pending = readPendingOrder();
    if (!pending) {
      navigate('/', { replace: true });
      return;
    }

    (async () => {
      try {
        const catalog = await getServices();
        const orderId = await submitPendingOrder(pending, catalog);
        clearPendingOrder();
        navigate(`/odeme/${orderId}`, { replace: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Sipariş oluşturulamadı.');
      }
    })();
  }, [navigate]);

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      {error ? (
        <div className="card w-full">
          <p className="text-sm text-red-700">{error}</p>
          <button className="btn-primary mt-4" onClick={() => navigate('/')}>
            Ana sayfaya dön
          </button>
        </div>
      ) : (
        <>
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald/30 border-t-emerald" />
          <p className="mt-4 text-sm text-muted">Talebiniz sipariş haline getiriliyor...</p>
        </>
      )}
    </section>
  );
}
