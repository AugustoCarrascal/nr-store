import type { ShippingOption, ShippingProvider } from "./types";
import { carriersProvider } from "./carriers";

const ZIPPIN_BASE = "https://api.zippin.com.ar/v2";

function getZippinAuth() {
  const key = process.env.ZIPPIN_API_KEY?.trim();
  const secret = process.env.ZIPPIN_API_SECRET?.trim();
  if (!key || !secret) return null;
  return "Basic " + Buffer.from(`${key}:${secret}`).toString("base64");
}

export const zippinProvider: ShippingProvider = {
  name: "zippin",
  async quote({ postalCode, units, subtotal }) {
    const auth = getZippinAuth();
    if (!auth) return carriersProvider.quote({ postalCode, units, subtotal });

    const payload = {
      ...(process.env.ZIPPIN_ACCOUNT_ID ? { account_id: Number(process.env.ZIPPIN_ACCOUNT_ID) } : {}),
      ...(process.env.ZIPPIN_ORIGIN_ID
        ? { origin_id: Number(process.env.ZIPPIN_ORIGIN_ID) }
        : {
            origin: {
              zipcode: process.env.STORE_ORIGIN_ZIPCODE || "1888",
              city: process.env.STORE_ORIGIN_CITY || "Florencio Varela",
              state: process.env.STORE_ORIGIN_STATE || "Buenos Aires",
            },
          }),
      destination: { zipcode: postalCode },
      items: [{ weight: Math.max(300, units * 300), height: 10, width: 25, length: 32, description: "Indumentaria NEXO 24", classification_id: 1 }],
      declared_value: Math.max(1000, subtotal),
    };

    const res = await fetch(`${ZIPPIN_BASE}/shipments/quote`, {
      method: "POST",
      headers: { Authorization: auth, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (!res.ok) throw new Error("Error cotizando envío en tiempo real");
    const data = await res.json();
    const options: ShippingOption[] = [];

    for (const r of data.results ?? data ?? []) {
      const name = r.carrier?.name ?? "";
      const isCA = /correo\s*argentino/i.test(name);
      const isAndreani = /andreani/i.test(name);
      if (!isCA && !isAndreani) continue;

      const carrier = isCA ? "Correo Argentino" : "Andreani";
      const price = Math.round(Number(r.amounts?.price_incl_tax ?? r.amounts?.price ?? 0));
      const etaDays = `${r.delivery_time?.min ?? 2} a ${r.delivery_time?.max ?? 5} días hábiles`;

      if (r.service_type?.code === "pickup_point" && Array.isArray(r.pickup_points) && r.pickup_points.length > 0) {
        for (const pt of r.pickup_points.slice(0, 2)) {
          const addr = [pt.address?.street, pt.address?.number, pt.address?.city].filter(Boolean).join(" ");
          options.push({
            id: `zippin:${r.carrier.id}:pickup_point:${pt.point_id}`,
            carrier,
            service: `Retiro en Sucursal ${pt.name}${addr ? ` (${addr})` : ""}`,
            price,
            etaDays,
            meta: { provider: "zippin", carrierId: r.carrier.id, serviceType: "pickup_point", pickupPointId: pt.point_id, pickupPointAddress: `${pt.name} - ${addr}` },
          });
        }
      } else {
        options.push({
          id: `zippin:${r.carrier.id}:${r.service_type?.code || "standard_delivery"}`,
          carrier,
          service: `Envío a domicilio (${r.service_type?.name || "Estándar"})`,
          price,
          etaDays,
          meta: { provider: "zippin", carrierId: r.carrier.id, serviceType: r.service_type?.code || "standard_delivery" },
        });
      }
    }
    return options;
  },
};
