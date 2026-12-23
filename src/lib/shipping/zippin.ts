import type { ShippingOption, ShippingProvider } from "./types";

const ZIPPIN_BASE = "https://api.zipnova.com.ar/v2";
let cachedOriginId: number | null = null;

function getZippinAuth() {
  const key = process.env.ZIPPIN_API_KEY?.trim();
  const secret = process.env.ZIPPIN_API_SECRET?.trim();
  if (!key || !secret) {
    throw new Error("Faltan ZIPPIN_API_KEY y ZIPPIN_API_SECRET en .env.local");
  }
  return "Basic " + Buffer.from(`${key}:${secret}`).toString("base64");
}

function cleanText(val: unknown): string {
  if (val === null || val === undefined) return "";
  const s = String(val).trim();
  return !s || s.toLowerCase() === "undefined" || s.toLowerCase() === "null" ? "" : s;
}

function normalizeArgentineZipcode(rawZipcode: string): string {
  const match4 = rawZipcode.trim().match(/\b(\d{4})\b/);
  if (match4) return match4[1];
  const digits = rawZipcode.replace(/\D/g, "");
  return digits.slice(0, 4) || rawZipcode.trim();
}

async function resolveOriginId(auth: string, accountId?: number): Promise<number | undefined> {
  if (process.env.ZIPPIN_ORIGIN_ID) return Number(process.env.ZIPPIN_ORIGIN_ID);
  if (cachedOriginId) return cachedOriginId;
  if (!accountId) return undefined;

  try {
    const res = await fetch(`${ZIPPIN_BASE}/accounts/${accountId}/origins`, {
      headers: { Authorization: auth, Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return undefined;
    const data = await res.json();
    const list = Array.isArray(data) ? data : data?.results ?? data?.origins ?? [];
    if (Array.isArray(list) && list[0]?.id) {
      cachedOriginId = Number(list[0].id);
      return cachedOriginId;
    }
  } catch {
    // Fallback a origin inline
  }
  return undefined;
}

export async function resolveDestination(
  auth: string,
  rawPostalCode: string
): Promise<{ zipcode: string; city: string; state: string; id?: number }> {
  const postalCode = normalizeArgentineZipcode(rawPostalCode);

  try {
    const res = await fetch(`${ZIPPIN_BASE}/locations?zipcode=${encodeURIComponent(postalCode)}`, {
      headers: { Authorization: auth, Accept: "application/json" },
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : data?.results ?? data?.locations ?? [];
      const first = Array.isArray(list) ? list[0] : undefined;
      if (first) {
        return {
          zipcode: postalCode,
          city: cleanText(first.city || first.name || first.locality) || "Ciudad",
          state: cleanText(first.state?.name || first.state || first.province) || "Buenos Aires",
          ...(first.id ? { id: Number(first.id) } : {}),
        };
      }
    }
  } catch {
    // Continuar con Georef AR
  }

  try {
    const geoRes = await fetch(
      `https://apis.datos.gob.ar/georef/api/localidades?codigo_postal=${encodeURIComponent(postalCode)}&max=1`,
      { cache: "no-store" }
    );
    if (geoRes.ok) {
      const geoData = await geoRes.json();
      const loc = geoData?.localidades?.[0];
      if (loc?.nombre && loc?.provincia?.nombre) {
        return {
          zipcode: postalCode,
          city: cleanText(loc.nombre),
          state: cleanText(loc.provincia.nombre),
        };
      }
    }
  } catch {
    // Continuar con rangos estándar
  }

  const cp = Number(postalCode);
  let state = "Buenos Aires";
  let city = postalCode === "1888" ? "Florencio Varela" : "Buenos Aires";

  if (cp >= 1000 && cp <= 1499) {
    state = "Ciudad Autónoma de Buenos Aires";
    city = "Ciudad Autónoma de Buenos Aires";
  } else if (cp >= 1600 && cp <= 1999) {
    state = "Buenos Aires";
    city = cp === 1888 ? "Florencio Varela" : "Buenos Aires";
  } else if (cp >= 2000 && cp <= 2999) {
    state = "Santa Fe";
    city = "Rosario";
  } else if (cp >= 3000 && cp <= 3399) {
    state = "Entre Ríos";
    city = "Paraná";
  } else if (cp >= 3400 && cp <= 3499) {
    state = "Corrientes";
    city = "Corrientes";
  } else if (cp >= 3500 && cp <= 3599) {
    state = "Chaco";
    city = "Resistencia";
  } else if (cp >= 3600 && cp <= 3699) {
    state = "Formosa";
    city = "Formosa";
  } else if (cp >= 3300 && cp <= 3389) {
    state = "Misiones";
    city = "Posadas";
  } else if (cp >= 4000 && cp <= 4199) {
    state = "Tucumán";
    city = "San Miguel de Tucumán";
  } else if (cp >= 4200 && cp <= 4399) {
    state = "Santiago del Estero";
    city = "Santiago del Estero";
  } else if (cp >= 4400 && cp <= 4599) {
    state = "Salta";
    city = "Salta";
  } else if (cp >= 4600 && cp <= 4699) {
    state = "Jujuy";
    city = "San Salvador de Jujuy";
  } else if (cp >= 4700 && cp <= 4799) {
    state = "Catamarca";
    city = "San Fernando del Valle de Catamarca";
  } else if (cp >= 5000 && cp <= 5299) {
    state = "Córdoba";
    city = "Córdoba";
  } else if (cp >= 5300 && cp <= 5399) {
    state = "La Rioja";
    city = "La Rioja";
  } else if (cp >= 5400 && cp <= 5499) {
    state = "San Juan";
    city = "San Juan";
  } else if (cp >= 5500 && cp <= 5699) {
    state = "Mendoza";
    city = "Mendoza";
  } else if (cp >= 5700 && cp <= 5899) {
    state = "San Luis";
    city = "San Luis";
  } else if (cp >= 6300 && cp <= 6399) {
    state = "La Pampa";
    city = "Santa Rosa";
  } else if (cp >= 8300 && cp <= 8399) {
    state = "Neuquén";
    city = "Neuquén";
  } else if (cp >= 8400 && cp <= 8599) {
    state = "Río Negro";
    city = "Viedma";
  } else if (cp >= 9000 && cp <= 9299) {
    state = "Chubut";
    city = "Rawson";
  } else if (cp >= 9300 && cp <= 9409) {
    state = "Santa Cruz";
    city = "Río Gallegos";
  } else if (cp >= 9410 && cp <= 9499) {
    state = "Tierra del Fuego";
    city = "Ushuaia";
  }

  return { zipcode: postalCode, city, state };
}

function extractQuoteItems(data: unknown): any[] {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];

  const obj = data as Record<string, any>;
  if (Array.isArray(obj.all_results)) return obj.all_results;
  if (Array.isArray(obj.results)) return obj.results;
  if (obj.results && typeof obj.results === "object") {
    return Object.values(obj.results).flat().filter(Boolean);
  }
  if (Array.isArray(obj.quotes)) return obj.quotes;
  if (Array.isArray(obj.rates)) return obj.rates;

  for (const val of Object.values(obj)) {
    if (Array.isArray(val) && val.some((item) => item && typeof item === "object" && "carrier" in item)) {
      return val;
    }
  }
  return [];
}

function formatPickupPointLabel(pt: any, carrier: string, index: number): { label: string; fullAddress: string } {
  const street = cleanText(pt?.address?.street || pt?.street);
  const number = cleanText(pt?.address?.number || pt?.number);
  const city = cleanText(pt?.address?.city || pt?.city);
  const addr = [street, number, city].filter(Boolean).join(" ").trim();

  const rawName = cleanText(pt?.name || pt?.description || pt?.point_name || pt?.title);
  if (rawName && addr && !rawName.toLowerCase().includes(street.toLowerCase())) {
    return { label: `${rawName} (${addr})`, fullAddress: `${rawName} - ${addr}` };
  }
  if (rawName) {
    return { label: rawName, fullAddress: addr ? `${rawName} - ${addr}` : rawName };
  }
  if (addr) {
    return { label: addr, fullAddress: addr };
  }
  return {
    label: `Sucursal ${carrier} #${index + 1}`,
    fullAddress: `Sucursal ${carrier} #${index + 1}`,
  };
}

export const zippinProvider: ShippingProvider = {
  name: "zippin",
  async quote({ postalCode, units, subtotal }) {
    const auth = getZippinAuth();
    const accountId = process.env.ZIPPIN_ACCOUNT_ID ? Number(process.env.ZIPPIN_ACCOUNT_ID) : undefined;
    const [originId, destination] = await Promise.all([
      resolveOriginId(auth, accountId),
      resolveDestination(auth, postalCode),
    ]);

    const payload = {
      ...(accountId ? { account_id: accountId } : {}),
      ...(originId
        ? { origin_id: originId }
        : {
            origin: {
              zipcode: cleanText(process.env.STORE_ORIGIN_ZIPCODE) || "1888",
              city: cleanText(process.env.STORE_ORIGIN_CITY) || "Florencio Varela",
              state: cleanText(process.env.STORE_ORIGIN_STATE) || "Buenos Aires",
            },
          }),
      destination,
      items: [
        {
          weight: Math.max(300, units * 300),
          height: Math.min(40, 4 * Math.max(1, units)),
          width: 25,
          length: 32,
          description: "Indumentaria NEXO 24",
          classification_id: 1,
        },
      ],
      declared_value: Math.max(1000, subtotal),
    };

    const res = await fetch(`${ZIPPIN_BASE}/shipments/quote`, {
      method: "POST",
      headers: {
        Authorization: auth,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error("Zipnova API error:", res.status, detail);
      throw new Error(`Error cotizando envío en tiempo real (${res.status})`);
    }

    const data = await res.json();
    const rawResults = extractQuoteItems(data);

    const detectedCarriers = Array.from(
      new Set(rawResults.map((item) => cleanText(item?.carrier?.name)).filter(Boolean))
    );
    if (detectedCarriers.length > 0) {
      console.log("Zipnova carriers recibidos:", detectedCarriers);
    }

    const options: ShippingOption[] = [];
    const seenIds = new Set<string>();
    const branchCountByCarrier: Record<string, number> = {};
    const homeCountByCarrier: Record<string, number> = {};

    const sortedResults = [...rawResults].sort((a, b) => {
      const pa = Number(a?.amounts?.price_incl_tax ?? a?.amounts?.price ?? Number.MAX_SAFE_INTEGER);
      const pb = Number(b?.amounts?.price_incl_tax ?? b?.amounts?.price ?? Number.MAX_SAFE_INTEGER);
      return pa - pb;
    });

    for (const r of sortedResults) {
      const name = cleanText(r.carrier?.name);
      const isCA = /correo\s*argentino/i.test(name);
      const isOca = /oca/i.test(name);
      if (!isCA && !isOca) continue;

      const carrier = isCA ? "Correo Argentino" : "OCA";
      const price = Math.round(Number(r.amounts?.price_incl_tax ?? r.amounts?.price ?? 0));
      if (!Number.isFinite(price) || price <= 0) continue;

      const minDays = cleanText(r.delivery_time?.min) || "2";
      const maxDays = cleanText(r.delivery_time?.max) || "5";
      const etaDays = `${minDays} a ${maxDays} días hábiles`;

      const serviceCode = cleanText(r.service_type?.code).toLowerCase();
      const isPickup =
        serviceCode.includes("pickup") ||
        serviceCode.includes("branch") ||
        serviceCode.includes("sucursal") ||
        (Array.isArray(r.pickup_points) && r.pickup_points.length > 0);

      if (isPickup && Array.isArray(r.pickup_points) && r.pickup_points.length > 0) {
        if ((branchCountByCarrier[carrier] ?? 0) >= 2) continue;

        for (let idx = 0; idx < r.pickup_points.length; idx++) {
          if ((branchCountByCarrier[carrier] ?? 0) >= 2) break;
          const pt = r.pickup_points[idx];
          const pointId = cleanText(pt.point_id ?? pt.id) || String(idx + 1);
          const dedupKey = `branch:${carrier}:${pointId}`;
          if (seenIds.has(dedupKey)) continue;
          seenIds.add(dedupKey);

          const numericPointId = Number(pt.point_id ?? pt.id);
          const { label, fullAddress } = formatPickupPointLabel(pt, carrier, idx);
          const cleanLabel = label.replace(/^Correo Argentino\s*-\s*/i, "").replace(/^OCA\s*-\s*/i, "");

          options.push({
            id: `zippin:${r.carrier.id}:pickup_point:${pointId}`,
            carrier,
            service: `${carrier} · Retiro en sucursal: ${cleanLabel}`,
            price,
            etaDays,
            meta: {
              provider: "zippin",
              carrierId: r.carrier.id,
              serviceType: "pickup_point",
              pickupPointId: Number.isFinite(numericPointId) && numericPointId > 0 ? numericPointId : undefined,
              pickupPointAddress: fullAddress,
            },
          });

          branchCountByCarrier[carrier] = (branchCountByCarrier[carrier] ?? 0) + 1;
        }
      } else {
        if ((homeCountByCarrier[carrier] ?? 0) >= 1) continue;
        const dedupKey = `home:${carrier}`;
        if (seenIds.has(dedupKey)) continue;
        seenIds.add(dedupKey);

        options.push({
          id: `zippin:${r.carrier.id}:${cleanText(r.service_type?.code) || "standard_delivery"}`,
          carrier,
          service: `${carrier} · Envío a domicilio`,
          price,
          etaDays,
          meta: {
            provider: "zippin",
            carrierId: r.carrier.id,
            serviceType: cleanText(r.service_type?.code) || "standard_delivery",
          },
        });

        homeCountByCarrier[carrier] = (homeCountByCarrier[carrier] ?? 0) + 1;
      }
    }

    return options;
  },
};
