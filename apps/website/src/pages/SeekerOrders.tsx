import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Plus, ChevronRight } from 'lucide-react';
import { listOrders, type Order } from '../lib/api';
import { formatTL, formatDate, StatusBadge } from '../lib/format';

export function SeekerOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listOrders()
      .then(setOrders)
      .catch((err) => setError(err instanceof Error ? err.message : 'Siparişler alınamadı.'));
  }, []);

  return (
    <section className="mx-auto max-w-3xl px-4 py-24">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-ink">Siparişlerim</h1>
        <button className="btn-primary py-2.5 px-4 text-sm" onClick={() => navigate('/talep')}>
          <Plus size={16} />
          Yeni Talep
        </button>
      </div>

      {error && <p className="mt-6 text-sm text-red-700">{error}</p>}

      {!orders && !error && (
        <div className="mt-10 flex justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald/30 border-t-emerald" />
        </div>
      )}

      {orders && orders.length === 0 && (
        <div className="card mt-8 text-center">
          <p className="text-sm text-muted">Henüz bir talebiniz yok.</p>
          <button className="btn-primary mt-4" onClick={() => navigate('/talep')}>
            İlk Talebinizi Oluşturun
          </button>
        </div>
      )}

      <div className="mt-8 space-y-4">
        {orders?.map((order) => (
          <Link
            key={order.id}
            to={`/siparis/${order.id}`}
            className="card flex items-center gap-4 transition-shadow hover:shadow-soft"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-parchment">
              <MapPin className="text-sage" size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-ink">
                {order.graves?.city} — {order.graves?.cemetery_name}
              </p>
              <p className="text-xs text-muted">{formatDate(order.scheduled_start_at)}</p>
              <div className="mt-2">
                <StatusBadge status={order.status} />
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-black text-ink">{formatTL(order.total_kurus)}</p>
              <ChevronRight className="ml-auto mt-1 text-stone/40" size={18} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
