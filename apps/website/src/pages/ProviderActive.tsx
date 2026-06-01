import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Upload, Play, CheckCircle2, Camera } from 'lucide-react';
import { completeOrder, listOrders, startOrder, type Order } from '../lib/api';
import { uploadProof, getCurrentCoords } from '../lib/upload';
import { formatTL, formatDate, StatusBadge } from '../lib/format';

const ACTIVE_STATUSES = new Set(['accepted', 'in_progress', 'completed', 'confirmed']);

function JobCard({ order, onChanged }: { order: Order; onChanged: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const proofCount = order.order_proofs?.length ?? 0;

  async function handleStart() {
    setBusy(true);
    setError(null);
    try {
      await startOrder(order.id);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Başlatılamadı.');
    } finally {
      setBusy(false);
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const coords = await getCurrentCoords();
      await uploadProof(order.id, file, coords);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Yükleme başarısız.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function handleComplete() {
    setBusy(true);
    setError(null);
    try {
      await completeOrder(order.id);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tamamlanamadı.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <MapPin size={15} className="text-sage" />
            {order.graves?.city} — {order.graves?.cemetery_name}
          </p>
          {order.graves?.section && (
            <p className="mt-0.5 text-xs text-muted">Konum: {order.graves.section}</p>
          )}
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
            <Calendar size={13} />
            {formatDate(order.scheduled_start_at)}
          </p>
        </div>
        <div className="text-right">
          <StatusBadge status={order.status} />
          <p className="mt-2 text-sm font-black text-emerald">{formatTL(order.subtotal_kurus)}</p>
        </div>
      </div>

      {order.note && <p className="mt-3 text-xs italic text-stone">"{order.note}"</p>}

      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

      {/* Eylemler — duruma göre */}
      {order.status === 'accepted' && (
        <button onClick={handleStart} disabled={busy} className="btn-primary mt-4 w-full justify-center py-2.5">
          <Play size={16} />
          {busy ? 'Başlatılıyor...' : 'İşe Başla'}
        </button>
      )}

      {order.status === 'in_progress' && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted">
            <Camera size={14} />
            {proofCount > 0 ? `${proofCount} kanıt yüklendi` : 'Henüz kanıt yüklenmedi'}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            capture="environment"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="btn-secondary w-full justify-center py-2.5"
          >
            <Upload size={16} />
            {busy ? 'Yükleniyor...' : 'Fotoğraf / Video Yükle'}
          </button>
          <button
            onClick={handleComplete}
            disabled={busy || proofCount === 0}
            className="btn-primary w-full justify-center py-2.5 disabled:opacity-50"
            title={proofCount === 0 ? 'Önce en az bir kanıt yükleyin' : undefined}
          >
            <CheckCircle2 size={16} />
            İşi Tamamla
          </button>
        </div>
      )}

      {(order.status === 'completed' || order.status === 'confirmed') && (
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-emerald">
          <CheckCircle2 size={16} />
          {order.status === 'confirmed' ? 'Onaylandı' : 'Tamamlandı — onay bekleniyor'}
        </p>
      )}
    </div>
  );
}

export function ProviderActive() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load() {
    listOrders()
      .then((all) => setOrders(all.filter((o) => ACTIVE_STATUSES.has(o.status))))
      .catch((err) => setError(err instanceof Error ? err.message : 'İşler alınamadı.'));
  }

  useEffect(load, []);

  return (
    <section className="mx-auto max-w-3xl px-4 py-24">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-ink">Aktif İşlerim</h1>
        <Link to="/saglayici/isler" className="btn-secondary py-2.5 px-4 text-sm">
          Yeni İşler
        </Link>
      </div>

      {error && <p className="mt-6 text-sm text-red-700">{error}</p>}

      {!orders && !error && (
        <div className="mt-10 flex justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald/30 border-t-emerald" />
        </div>
      )}

      {orders && orders.length === 0 && (
        <div className="card mt-8 text-center">
          <p className="text-sm text-muted">Henüz kabul ettiğiniz bir iş yok.</p>
          <Link to="/saglayici/isler" className="btn-primary mt-4 inline-flex">
            İşlere Göz At
          </Link>
        </div>
      )}

      <div className="mt-8 space-y-4">
        {orders?.map((order) => (
          <JobCard key={order.id} order={order} onChanged={load} />
        ))}
      </div>
    </section>
  );
}
