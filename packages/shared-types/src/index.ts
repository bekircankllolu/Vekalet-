export type UserRole = 'seeker' | 'provider' | 'admin';

export type OrderStatus =
  | 'pending_payment'
  | 'open'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'confirmed'
  | 'cancelled';

export type ProofMediaType = 'photo' | 'video';

export interface ServiceCatalogItem {
  id: string;
  name: string;
  description: string | null;
  basePriceKurus: number;
  isActive: boolean;
}

export interface ServiceAddon {
  id: string;
  name: string;
  priceKurus: number;
  isActive: boolean;
}

export interface Grave {
  id: string;
  seekerId: string;
  cemeteryName: string;
  city: string;
  district: string | null;
  section: string | null;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface OrderSummary {
  id: string;
  status: OrderStatus;
  graveId: string;
  seekerId: string;
  providerId: string | null;
  scheduledStartAt: string;
  scheduledEndAt: string;
  subtotalKurus: number;
  platformFeeKurus: number;
  totalKurus: number;
  createdAt: string;
}

export interface CreateOrderItemInput {
  serviceId: string;
  quantity: number;
  addonIds?: string[];
}

export interface CreateOrderInput {
  graveId: string;
  scheduledStartAt: string;
  scheduledEndAt: string;
  items: CreateOrderItemInput[];
  note?: string;
}

export interface PriceBreakdown {
  subtotalKurus: number;
  platformFeeKurus: number;
  totalKurus: number;
  providerPayoutKurus: number;
}

export const PLATFORM_FEE_RATE = 0.2;

export function calculatePrice(subtotalKurus: number): PriceBreakdown {
  const platformFeeKurus = Math.round(subtotalKurus * PLATFORM_FEE_RATE);

  return {
    subtotalKurus,
    platformFeeKurus,
    totalKurus: subtotalKurus + platformFeeKurus,
    providerPayoutKurus: subtotalKurus,
  };
}
