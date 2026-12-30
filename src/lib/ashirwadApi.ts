const API_BASE = (
  import.meta.env.VITE_POS_API_URL || 'https://ashirwad-familiy-restaurent-management.onrender.com'
).replace(/\/+$/, '');

export interface PublicMenuItem {
  id: string;
  name: string;
  description?: string | null;
  basePrice: string | number;
  offerPrice?: string | number | null;
  foodType: 'VEG' | 'NON_VEG' | 'EGG' | string;
  imageUrl?: string | null;
  isFeatured?: boolean;
  isCombo?: boolean;
  comboItemsJson?: string[] | null;
  variants?: Array<{ id: string; name: string; price: string | number }>;
}

export interface PublicCategory {
  id: string;
  name: string;
  items: PublicMenuItem[];
}

export interface PublicOffer {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  discountText?: string | null;
  placement: string;
  value: string | number;
  discountType: string;
  minOrderAmount: string | number;
}

export interface PublicMedia {
  id: string;
  title: string;
  section: 'HERO' | 'INTERIOR' | 'EXTERIOR' | 'GALLERY';
  imageUrl: string;
  sortOrder: number;
}

export interface PublicDeliveryZone {
  id: string;
  name: string;
  minKm: number;
  maxKm: number;
  charge: string | number;
  minOrderValue: string | number;
  freeAbove?: string | number | null;
}

export interface PublicSettings {
  restaurantName: string;
  address?: string | null;
  phone?: string | null;
  whatsappNumber?: string | null;
  timingsLabel?: string | null;
  announcementText?: string | null;
  isStoreOpen?: boolean;
  closingTime?: string;
  deliveryEnabled?: boolean;
  fixedDeliveryCharge?: string | number;
  freeDeliveryAbove?: string | number | null;
  minDeliveryOrder?: string | number;
  maxDeliveryRadiusKm?: number;
  codEnabled?: boolean;
  codMaxOrderAmount?: string | number;
  forceAdvanceForNewNumbers?: boolean;
  advancePercentForHighOrNew?: number;
  estimatedDeliveryMinutes?: number;
  upiId?: string | null;
  upiPayeeName?: string | null;
}

export interface PublicMenuPayload {
  categories: PublicCategory[];
  combos: Array<PublicMenuItem & { categoryName?: string }>;
  offers: PublicOffer[];
  media: PublicMedia[];
  deliveryZones: PublicDeliveryZone[];
  settings: PublicSettings | null;
}

export interface DeliveryQuote {
  allowed: boolean;
  reason?: string;
  deliveryCharge: number;
  distanceKm: number | null;
  minOrderValue: number;
  freeAbove: number | null;
  codAllowed: boolean;
  requireAdvance: boolean;
  advancePercent: number;
  estimatedMinutes: number;
  matchedZoneName: string | null;
}

export interface TrackOrderPayload {
  restaurantName?: string;
  tokenNumber: number;
  status: string;
  deliveryStatus: string;
  estimatedMinutes: number;
  deliveryCharge?: number;
  totalAmount: number;
  createdAt: string;
  items: Array<{ itemName: string; quantity: number }>;
  rider: { name: string; phone: string } | null;
}

export async function fetchPublicMenu(signal?: AbortSignal): Promise<PublicMenuPayload> {
  const res = await fetch(`${API_BASE}/api/menu/public`, { signal });
  if (!res.ok) throw new Error('Unable to load live menu');
  return (await res.json()) as PublicMenuPayload;
}

export async function fetchDeliveryQuote(input: {
  subtotal: number;
  lat?: number | null;
  lng?: number | null;
  zoneId?: string | null;
  customerPhone?: string | null;
}): Promise<{ quote?: DeliveryQuote; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/delivery/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = (await res.json().catch(() => ({}))) as { quote?: DeliveryQuote; error?: string };
    if (!res.ok) return { error: data.error || 'Delivery not available for this location', quote: data.quote };
    return data;
  } catch {
    return {};
  }
}

export async function lookupSavedAddress(phone: string): Promise<{
  found: boolean;
  saved?: {
    customerName?: string | null;
    deliveryAddr?: string | null;
    landmark?: string | null;
    mapPinUrl?: string | null;
    lat?: number | null;
    lng?: number | null;
  };
}> {
  const res = await fetch(`${API_BASE}/api/delivery/saved-address`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone }),
  });
  if (!res.ok) return { found: false };
  return res.json();
}

export async function submitPublicOrder(payload: {
  orderType: 'DELIVERY' | 'TAKEAWAY';
  customerName: string;
  customerPhone: string;
  deliveryAddr?: string;
  landmark?: string;
  mapPinUrl?: string;
  lat?: number | null;
  lng?: number | null;
  zoneId?: string | null;
  paymentChoice: 'COD' | 'UPI_ADVANCE';
  notes?: string;
  idempotencyKey: string;
  items: Array<{ menuItemId: string; quantity: number; variant?: string }>;
}): Promise<{
  order: { id: string; tokenNumber: number; trackingToken?: string | null; totalAmount: string; status: string };
}> {
  const res = await fetch(`${API_BASE}/api/orders/public`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 409) {
    throw new Error(data.error || 'One or more dishes just went out of stock. Please refresh menu.');
  }
  if (res.status === 429) {
    throw new Error('Too many requests right now. Please wait 30 seconds and try again.');
  }
  if (!res.ok) {
    throw new Error(data.error || 'Could not place order right now.');
  }
  return data;
}

export async function fetchTrackOrder(trackingToken: string): Promise<TrackOrderPayload> {
  const res = await fetch(`${API_BASE}/api/track/${encodeURIComponent(trackingToken)}`);
  const data = await res.json().catch(() => ({}));
  const record = data.tracking || data.order;
  if (!res.ok || !record) {
    throw new Error(data.error || 'Tracking link not found');
  }
  return record as TrackOrderPayload;
}
