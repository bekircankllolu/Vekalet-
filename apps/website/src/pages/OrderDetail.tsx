import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, ArrowLeft } from 'lucide-react';
import {
  confirmOrder,
  getOrder,
  type Order,
  type OrderProof,
} from '../lib/api';
import { getProofViewUrl } from '../lib/upload';
import { useAuth } from '../lib/auth';
import { formatTL, formatDate, StatusBadge } from '../lib/format';

function ProofThumb({ proof }: { proof: OrderProof }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    getProofViewUrl(proof.storage_path).then(setUrl);
  }, [proof.storage_path]);

  if (!url) {
    return <div className="aspect-square animate-pulse rounded-2xl bg-parchment" />;
  }

  return proof.media_type === 'video' ? (
    <video src={url} controls className="aspect-square w-full rounded-2xl object-cover" />
  ) : (
    <img src={url} alt="Kanıt" className="aspect-square w-full rounded-2xl object-cover" />
  );
}

export function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function load() {
    if (!id) return;
    getOrder(id)
      .then(setOrder)
      .catch((err) => setError(err instanceof Error ? err.message : 'Sipariş bulunamadı.'));
  }

  useEffect(load, [id]);

  async function handleConfirm() {
    if (!id) return;
    setBusy(true);
    try {
      await confirmOrder(id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Onaylanamadı.');
    } finally {
      setBusy(false);
    }
  }

  if (error && !order) {
    return <section className="mx-auto max-w-2xl px-4 py-24 text-center text-sm text-red-700">{error}</section>;
  }

  if (!order) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald/30 border-t-emerald" />
      </div>
    );
  }

  const proofs = order.order_proofs ?? [];
  const isSeeker = profile?.role === 'seeker';

  return (
    <section className="mx-auto max-w-2xl px-4 py-24">
      <Link to="/siparislerim" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
        <ArrowLeft size={16} />
        Siparişlerim
      </Link>

      <div className="card">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-ink">
              {order.graves?.city} — {order.graves?.cemetery_name}
            </h1>
            {order.graves?.section && (
              <p className="text-xs text-muted">Konum: {order.graves.section}</p>
            )}
            <p className="mt-1 text-xs text-muted">{formatDate(order.scheduled_start_at)}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        {order.note && (
          <p className="mt-4 rounded-2xl bg-parchment px-4 py-3 text-sm text-stone">{order.note}</p>
        )}

        <div className="mt-6 space-y-2 border-t border-line pt-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted">Hizmet bedeli</span>
            <span className="font-semibold text-ink">{formatTL(order.subtotal_kurus)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Platform hizmet bedeli</span>
            <span className="font-semibold text-ink">{formatTL(order.platform_fee_kurus)}</span>
          </div>
          <div className="flex justify-between rounded-2xl bg-emerald-light px-3 py-2.5">
            <span className="font-bold text-emerald">Toplam</span>
            <span className="font-black text-emerald">{formatTL(order.total_kurus)}</span>
          </div>
        </div>

        {order.status === 'pending_payment' && (
          <Link to={`/odeme/${order.id}`} className="btn-primary mt-6 w-full justify-center py-3">
            <CreditCard size={18} />
            Ödemeyi Tamamla
          </Link>
        )}
      </div>

      {/* Kanıtlar */}
      <div className="card mt-6">
        <h2 className="text-base font-bold text-ink">Hizmet Kanıtları</h2>
        {proofs.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            Sağlayıcı henüz fotoğraf/video yüklemedi.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {proofs.map((proof) => (
              <ProofThumb key={proof.id} proof={proof} />
            ))}
          </div>
        )}

        {isSeeker && order.status === 'completed' && (
          <button
            onClick={handleConfirm}
            disabled={busy}
            className="btn-primary mt-6 w-full justify-center py-3"
          >
            <CheckCircle2 size={18} />
            {busy ? 'Onaylanıyor...' : 'Hizmeti Onayla'}
          </button>
        )}
        {order.status === 'confirmed' && (
          <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-emerald">
            <CheckCircle2 size={16} /> Hizmet onaylandı. Allah kabul etsin.
          </p>
        )}
      </div>
    </section>
  );
}
