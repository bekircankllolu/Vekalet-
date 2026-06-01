import type { OrderStatus } from './api';

export function formatTL(kurus: number): string {
  return `${(kurus / 100).toLocaleString('tr-TR')} ₺`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: 'Ödeme bekleniyor',
  open: 'Sağlayıcı aranıyor',
  accepted: 'Kabul edildi',
  in_progress: 'İşlem sürüyor',
  completed: 'Tamamlandı — onayınız bekleniyor',
  confirmed: 'Onaylandı',
  cancelled: 'İptal edildi',
};

export const STATUS_STYLES: Record<OrderStatus, string> = {
  pending_payment: 'bg-amber-100 text-amber-800',
  open: 'bg-blue-100 text-blue-800',
  accepted: 'bg-indigo-100 text-indigo-800',
  in_progress: 'bg-purple-100 text-purple-800',
  completed: 'bg-emerald-light text-emerald',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-700',
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
