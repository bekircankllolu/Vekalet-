import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Settings } from 'lucide-react';
import { acceptOrder, listNearby, type Order } from '../lib/api';
import { formatTL, formatDate } from '../lib/format';

export function ProviderJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  function load() {
    listNearby()
      .then(setJobs)
      .catch((err) => setError(err instanceof Error ? err.message : 'İşler alınamadı.'));
  }

  useEffect(load, []);

  async function handleAccept(orderId: string) {
    setAcceptingId(orderId);
    try {
      await acceptOrder(orderId);
      navigate('/saglayici/aktif');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kabul edilemedi.');
      setAcceptingId(null);
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-24">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-ink">Yakındaki İşler</h1>
        <div className="flex gap-2">
          <Link to="/saglayici/aktif" className="btn-secondary py-2.5 px-4 text-sm">
            Aktif İşlerim
          </Link>
          <Link
            to="/saglayici/onboarding"
            className="flex items-center justify-center rounded-xl border border-line bg-white px-3 text-stone hover:bg-parchment"
            aria-label="Bölgelerim"
          >
            <Settings size={18} />
          </Link>
        </div>
      </div>

      {error && <p className="mt-6 text-sm text-red-700">{error}</p>}

      {!jobs && !error && (
        <div className="mt-10 flex justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald/30 border-t-emerald" />
        </div>
      )}

      {jobs && jobs.length === 0 && (
        <div className="card mt-8 text-center">
          <p className="text-sm text-muted">
            Bölgenizde şu an açık iş yok. Daha fazla iş görmek için hizmet bölgelerinizi
            genişletebilirsiniz.
          </p>
          <Link to="/saglayici/onboarding" className="btn-primary mt-4 inline-flex">
            Bölgelerimi Düzenle
          </Link>
        </div>
      )}

      <div className="mt-8 space-y-4">
        {jobs?.map((job) => (
          <div key={job.id} className="card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                  <MapPin size={15} className="text-sage" />
                  {job.graves?.city} — {job.graves?.cemetery_name}
                </p>
                {job.graves?.section && (
                  <p className="mt-0.5 text-xs text-muted">Konum: {job.graves.section}</p>
                )}
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                  <Calendar size={13} />
                  {formatDate(job.scheduled_start_at)}
                </p>
                {job.note && <p className="mt-2 text-xs italic text-stone">"{job.note}"</p>}
              </div>
              <div className="text-right">
                <p className="text-2xs text-muted">Kazancınız</p>
                <p className="text-lg font-black text-emerald">{formatTL(job.subtotal_kurus)}</p>
              </div>
            </div>
            <button
              onClick={() => handleAccept(job.id)}
              disabled={acceptingId === job.id}
              className="btn-primary mt-4 w-full justify-center py-2.5"
            >
              {acceptingId === job.id ? 'Kabul ediliyor...' : 'İşi Kabul Et'}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
