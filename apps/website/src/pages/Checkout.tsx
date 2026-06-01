import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CreditCard, ShieldCheck } from 'lucide-react';
import { checkout, getOrder, simulatePaymentSuccess, type Order } from '../lib/api';
import { formatTL, formatDate } from '../lib/format';

export function Checkout() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    getOrder(orderId)
      .then(setOrder)
      .catch((err) => setError(err instanceof Error ? err.message : 'Sipariş bulunamadı.'));
  }, [orderId]);

  async function handlePay() {
    if (!orderId) return;
    setError(null);
    setPaying(true);
    try {
      const result = await checkout(orderId);
      // iyzico gerçek entegrasyonu gelene kadar başarıyı simüle ediyoruz.
      await simulatePaymentSuccess(result.payment.iyzico_conversation_id);
      navigate(`/siparis/${orderId}`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ödeme başarısız.');
    } finally {
      setPaying(false);
    }
  }

  if (error && !order) {
    return (
      <section className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="text-sm text-red-700">{error}</p>
      </section>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald/30 border-t-emerald" />
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-lg px-4 py-24">
      <div className="card">
        <h1 className="font-display text-2xl font-bold text-ink">Ödeme</h1>
        <p className="mt-1 text-sm text-muted">
          {order.graves?.city} — {order.graves?.cemetery_name}
        </p>
        <p className="mt-1 text-xs text-muted">{formatDate(order.scheduled_start_at)}</p>

        <div className="mt-6 space-y-2 border-t border-line pt-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted">Hizmet bedeli</span>
            <span className="font-semibold text-ink">{formatTL(order.subtotal_kurus)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Platform hizmet bedeli (%20)</span>
            <span className="font-semibold text-ink">{formatTL(order.platform_fee_kurus)}</span>
          </div>
          <div className="flex justify-between rounded-2xl bg-emerald-light px-3 py-2.5">
            <span className="font-bold text-emerald">Toplam</span>
            <span className="font-black text-emerald">{formatTL(order.total_kurus)}</span>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          <ShieldCheck size={16} className="mt-0.5 shrink-0" />
          <span>
            iyzico ödeme entegrasyonu test aşamasındadır. "Ödemeyi Tamamla" butonu şu an
            başarılı ödemeyi simüle eder ve talebinizi sağlayıcılara açar.
          </span>
        </div>

        {error && (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          onClick={handlePay}
          disabled={paying || order.status !== 'pending_payment'}
          className="btn-primary mt-6 w-full justify-center py-3"
        >
          <CreditCard size={18} />
          {order.status !== 'pending_payment'
            ? 'Ödeme alındı'
            : paying
              ? 'İşleniyor...'
              : 'Ödemeyi Tamamla'}
        </button>
      </div>
    </section>
  );
}
