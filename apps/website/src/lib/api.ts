import { appConfig } from '../config';
import { supabase } from './supabase';

// ---- Tipler (apps/api yanıtlarının hafif istemci karşılıkları) ----

export type OrderStatus =
  | 'pending_payment'
  | 'open'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'confirmed'
  | 'cancelled';

export interface Service {
  id: string;
  name: string;
  description: string | null;
  base_price_kurus: number;
}

export interface ServiceAddon {
  id: string;
  name: string;
  price_kurus: number;
}

export interface ServiceCatalog {
  services: Service[];
  addons: ServiceAddon[];
}

export interface Grave {
  id: string;
  seeker_id: string;
  cemetery_name: string;
  city: string;
  district: string | null;
  section: string | null;
  description: string | null;
  created_at: string;
}

export interface OrderProof {
  id: string;
  order_id: string;
  media_type: 'photo' | 'video';
  storage_path: string;
  latitude: number | null;
  longitude: number | null;
  captured_at: string;
}

export interface OrderItem {
  id: string;
  service_id: string;
  quantity: number;
  unit_price_kurus: number;
  addon_snapshot: ServiceAddon[];
}

export interface Order {
  id: string;
  seeker_id: string;
  provider_id: string | null;
  grave_id: string;
  status: OrderStatus;
  scheduled_start_at: string;
  scheduled_end_at: string;
  note: string | null;
  subtotal_kurus: number;
  platform_fee_kurus: number;
  total_kurus: number;
  created_at: string;
  graves?: Grave | null;
  order_items?: OrderItem[];
  order_proofs?: OrderProof[];
  reviews?: { id: string; rating: number; comment: string | null }[];
}

export interface ServiceArea {
  id: string;
  city: string;
  district: string | null;
  cemetery_name: string | null;
  created_at: string;
}

export interface CreateOrderInput {
  graveId: string;
  scheduledStartAt: string;
  scheduledEndAt: string;
  note?: string;
  items: { serviceId: string; quantity: number; addonIds: string[] }[];
}

// ---- Çekirdek istek sarmalayıcısı (mobile/src/api/client.ts deseni + Bearer) ----

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const response = await fetch(`${appConfig.apiUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `İstek başarısız (${response.status})`);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

// ---- Auth ----

export function registerProfile(input: {
  userId: string;
  fullName: string;
  phone: string;
  role: 'seeker' | 'provider';
  consentKvkk: boolean;
}) {
  // /auth/register kimlik doğrulaması gerektirmez (userId gövdede gönderilir).
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

// ---- Katalog ----

export function getServices() {
  return apiRequest<ServiceCatalog>('/services');
}

// ---- Mezarlar ----

export function listGraves() {
  return apiRequest<Grave[]>('/graves');
}

export function createGrave(input: {
  cemeteryName: string;
  city: string;
  district?: string;
  section?: string;
  description?: string;
}) {
  return apiRequest<Grave>('/graves', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

// ---- Siparişler (seeker) ----

export function createOrder(input: CreateOrderInput) {
  return apiRequest<Order>('/orders', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function listOrders() {
  return apiRequest<Order[]>('/orders');
}

export function getOrder(id: string) {
  return apiRequest<Order>(`/orders/${id}`);
}

export function confirmOrder(id: string) {
  return apiRequest<Order>(`/orders/${id}/confirm`, { method: 'PATCH' });
}

export function cancelOrder(id: string) {
  return apiRequest<Order>(`/orders/${id}/cancel`, { method: 'PATCH' });
}

// ---- Ödeme (iyzico stub + dev onayı) ----

export interface CheckoutResult {
  payment: { id: string; iyzico_conversation_id: string; status: string };
  checkoutUrl: string | null;
  message: string;
}

export function checkout(orderId: string) {
  return apiRequest<CheckoutResult>('/payments/checkout', {
    method: 'POST',
    body: JSON.stringify({ orderId }),
  });
}

// iyzico gerçek entegrasyonu gelene kadar başarılı ödemeyi simüle eder.
export function simulatePaymentSuccess(conversationId: string) {
  return apiRequest('/payments/callback', {
    method: 'POST',
    body: JSON.stringify({ conversationId, status: 'success' }),
  });
}

// ---- Provider akışı ----

export function listNearby() {
  return apiRequest<Order[]>('/orders/nearby');
}

export function acceptOrder(id: string) {
  return apiRequest<Order>(`/orders/${id}/accept`, { method: 'PATCH' });
}

export function startOrder(id: string) {
  return apiRequest<Order>(`/orders/${id}/start`, { method: 'PATCH' });
}

export function completeOrder(id: string) {
  return apiRequest<Order>(`/orders/${id}/complete`, { method: 'PATCH' });
}

export function listServiceAreas() {
  return apiRequest<ServiceArea[]>('/providers/service-areas');
}

export function addServiceArea(input: { city: string; district?: string; cemeteryName?: string }) {
  return apiRequest<ServiceArea>('/providers/service-areas', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function deleteServiceArea(id: string) {
  return apiRequest<void>(`/providers/service-areas/${id}`, { method: 'DELETE' });
}

// ---- Kanıt yükleme ----

export interface ProofUploadTarget {
  path: string;
  token: string;
  signedUrl: string;
}

export function getProofUploadUrl(orderId: string, fileName: string) {
  return apiRequest<ProofUploadTarget>(`/orders/${orderId}/proof-upload-url`, {
    method: 'POST',
    body: JSON.stringify({ fileName }),
  });
}

export function createProof(
  orderId: string,
  input: { mediaType: 'photo' | 'video'; storagePath: string; latitude?: number; longitude?: number },
) {
  return apiRequest<OrderProof>(`/orders/${orderId}/proofs`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

// ---- Paket → servis eşlemesi (à-la-carte sonraki faz; MVP'de sabit paketler) ----

export const PACKAGE_DEFS: Record<
  string,
  { serviceNames: string[]; addonNames: string[] }
> = {
  temel: {
    serviceNames: ['Mezar Temizleme', 'Dua Okuma (Fatiha)', 'Fotoğraf/Video Belgeleme'],
    addonNames: [],
  },
  tam: {
    serviceNames: [
      'Mezar Temizleme',
      'Dua Okuma (Fatiha)',
      'Fotoğraf/Video Belgeleme',
      'Çiçek Bırakma',
    ],
    addonNames: [],
  },
  premium: {
    serviceNames: [
      'Mezar Temizleme',
      'Dua Okuma (Fatiha)',
      'Fotoğraf/Video Belgeleme',
      'Çiçek Bırakma',
    ],
    addonNames: ['Ekstra çiçek', 'Mum'],
  },
};

export interface BuiltPackage {
  items: { serviceId: string; quantity: number; addonIds: string[] }[];
  subtotalKurus: number;
}

// Katalogdan seçili paketin sipariş kalemlerini ve gerçek fiyatını üretir.
export function buildPackage(packageId: string, catalog: ServiceCatalog): BuiltPackage | null {
  const def = PACKAGE_DEFS[packageId];
  if (!def) return null;

  const services = def.serviceNames
    .map((name) => catalog.services.find((s) => s.name === name))
    .filter((s): s is Service => Boolean(s));

  if (services.length === 0) return null;

  const addons = def.addonNames
    .map((name) => catalog.addons.find((a) => a.name === name))
    .filter((a): a is ServiceAddon => Boolean(a));

  const addonIds = addons.map((a) => a.id);
  const items = services.map((service, index) => ({
    serviceId: service.id,
    quantity: 1,
    // Eklentileri ilk kaleme bağla (API addon toplamını kaleme göre hesaplar).
    addonIds: index === 0 ? addonIds : [],
  }));

  const subtotalKurus =
    services.reduce((sum, s) => sum + s.base_price_kurus, 0) +
    addons.reduce((sum, a) => sum + a.price_kurus, 0);

  return { items, subtotalKurus };
}
