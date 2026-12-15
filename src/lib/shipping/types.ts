export type ShippingQuoteRequest = {
  postalCode: string; // 4 dígitos
  units: number; // cantidad total de prendas
  subtotal: number; // valor declarado
};

export type ShippingOption = {
  id: string;
  carrier: string;
  service: string;
  price: number;
  etaDays: string;
  meta?: {
    provider: "zippin" | "fallback";
    carrierId?: number;
    serviceType?: string;
    pickupPointId?: number;
    pickupPointAddress?: string;
  };
};

export interface ShippingProvider {
  name: string;
  quote(req: ShippingQuoteRequest): Promise<ShippingOption[]>;
}
