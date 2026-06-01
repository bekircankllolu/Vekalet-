import { buildPackage, createGrave, createOrder, type ServiceCatalog } from './api';

export interface PendingOrder {
  selectedPackage: string;
  city: string;
  name: string;
  phone: string;
  cemeteryName: string;
  plotInfo: string;
  note: string;
  scheduledDate: string; // yyyy-mm-dd
}

const PENDING_KEY = 'pendingOrder';

export function savePendingOrder(payload: PendingOrder) {
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(payload));
}

export function readPendingOrder(): PendingOrder | null {
  const raw = sessionStorage.getItem(PENDING_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PendingOrder;
  } catch {
    return null;
  }
}

export function clearPendingOrder() {
  sessionStorage.removeItem(PENDING_KEY);
}

// Formdan gelen talebi gerçek mezar + sipariş kayıtlarına dönüştürür, sipariş id döner.
export async function submitPendingOrder(
  payload: PendingOrder,
  catalog: ServiceCatalog,
): Promise<string> {
  const built = buildPackage(payload.selectedPackage, catalog);
  if (!built) throw new Error('Seçilen paket için hizmet kataloğu bulunamadı.');

  const grave = await createGrave({
    cemeteryName: payload.cemeteryName.trim() || 'Belirtilmedi',
    city: payload.city,
    section: payload.plotInfo.trim() || undefined,
  });

  const start = new Date(`${payload.scheduledDate}T09:00:00`);
  const end = new Date(`${payload.scheduledDate}T17:00:00`);

  const order = await createOrder({
    graveId: grave.id,
    scheduledStartAt: start.toISOString(),
    scheduledEndAt: end.toISOString(),
    note: payload.note.trim() || undefined,
    items: built.items,
  });

  return order.id;
}
