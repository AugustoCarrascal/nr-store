import { zippinProvider } from "./zippin";
import type { ShippingOption } from "./types";

export interface QuoteInput {
  postalCode: string;
  units: number;
  subtotal: number;
}

const VARELA_CPS = new Set(["1888"]);
const NEARBY_CPS = new Set(["1884", "1886", "1878", "1879", "1881", "1882"]);

function getLocalOptions(postalCode: string): ShippingOption[] {
  const cp = postalCode.trim();
  const local: ShippingOption[] = [];

  if (VARELA_CPS.has(cp)) {
    local.push({
      id: "local:pickup:varela-1888",
      carrier: "NEXO 24",
      service: "Retiro en Florencio Varela (Coordinar por WhatsApp)",
      price: 0,
      etaDays: "Coordinación en el día",
      meta: {
        provider: "fallback",
        serviceType: "local_pickup",
      },
    });
    local.push({
      id: "local:moto:varela-1888",
      carrier: "Cadetería Local",
      service: "Envío en moto · Florencio Varela (CP 1888)",
      price: 4500,
      etaDays: "24 a 48 hs hábiles",
      meta: {
        provider: "fallback",
        serviceType: "local_moto",
      },
    });
  } else if (NEARBY_CPS.has(cp)) {
    local.push({
      id: "local:moto:zona-sur",
      carrier: "Cadetería Local",
      service: `Envío en moto · Zona sur (CP ${cp})`,
      price: 6000,
      etaDays: "24 a 48 hs hábiles",
      meta: {
        provider: "fallback",
        serviceType: "local_moto",
      },
    });
  }

  return local;
}

export async function quoteShipping(input: QuoteInput): Promise<ShippingOption[]> {
  const localOptions = getLocalOptions(input.postalCode);
  const apiOptions = await zippinProvider.quote(input);
  return [...localOptions, ...apiOptions];
}

export type { ShippingOption } from "./types";
