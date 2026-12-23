import { createAdminClient } from "@/lib/supabase/admin";
import { resolveDestination } from "./zippin";

const ZIPPIN_BASE = "https://api.zipnova.com.ar/v2";

export interface GeneratedLabel {
  trackingNumber: string | null;
  labelPdfBase64: string | null;
  labelFilename: string;
}

// Zipnova devuelve la etiqueta en base64 dentro de un JSON y puede tardar en generarla
export async function fetchLabelBase64(url: string, auth: string): Promise<string | null> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, { headers: { Authorization: auth, Accept: "application/json" }, cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const content = data.body ?? data.content ?? data.data;
      if (typeof content === "string" && content) return content;
      console.error("zipnova label: respuesta inesperada", Object.keys(data));
      return null;
    }
    console.error("zipnova label:", res.status, await res.text().catch(() => ""));
    if (attempt < 3) await new Promise((r) => setTimeout(r, 3000));
  }
  return null;
}

export async function createShipmentAndGetLabel(orderId: string): Promise<GeneratedLabel> {
  const key = process.env.ZIPPIN_API_KEY?.trim();
  const secret = process.env.ZIPPIN_API_SECRET?.trim();
  if (!key || !secret) {
    console.error("zippin: faltan ZIPPIN_API_KEY o ZIPPIN_API_SECRET");
    return { trackingNumber: null, labelPdfBase64: null, labelFilename: "" };
  }

  const auth = "Basic " + Buffer.from(`${key}:${secret}`).toString("base64");
  const admin = createAdminClient();
  const { data: order } = await admin.from("orders").select("*").eq("id", orderId).maybeSingle();
  if (!order || order.shipping_meta?.provider !== "zippin") {
    console.error("zippin: orden inexistente o provider != zippin", {
      orderId,
      provider: order?.shipping_meta?.provider,
    });
    return { trackingNumber: null, labelPdfBase64: null, labelFilename: "" };
  }
  if (order.tracking_number) {
    return { trackingNumber: order.tracking_number, labelPdfBase64: null, labelFilename: "" };
  }

  try {
    const { data: items } = await admin.from("order_items").select("quantity").eq("order_id", orderId);
    const totalUnits = (items ?? []).reduce((acc, i) => acc + Number(i.quantity || 1), 0);
    const meta = order.shipping_meta;
    const dniMatch = String(order.notes ?? "").match(/DNI:\s*(\d+)/i);

    const location = await resolveDestination(auth, String(order.postal_code ?? ""));
    const firstPart = String(order.address ?? "").split(",")[0].trim();
    const streetMatch = firstPart.match(/^(.+?)\s+(\d{1,6})$/);

    const destination: Record<string, unknown> = {
      name: order.customer_name,
      document: dniMatch ? dniMatch[1] : "11111111",
      email: order.customer_email,
      phone: order.customer_phone,
      zipcode: order.postal_code,
      street: streetMatch ? streetMatch[1] : order.address,
      street_number: streetMatch ? streetMatch[2] : "S/N",
      street_extras: order.address,
      city: location.city,
      state: location.state,
      ...(meta.serviceType === "pickup_point" && meta.pickupPointId ? { point_id: Number(meta.pickupPointId) } : {}),
    };

    const body = {
      ...(process.env.ZIPPIN_ACCOUNT_ID ? { account_id: Number(process.env.ZIPPIN_ACCOUNT_ID) } : {}),
      external_id: order.id.replace(/-/g, "").slice(0, 30),
      carrier_id: Number(meta.carrierId),
      service_type: meta.serviceType || "standard_delivery",
      ...(process.env.ZIPPIN_ORIGIN_ID
        ? { origin_id: Number(process.env.ZIPPIN_ORIGIN_ID) }
        : {
            origin: {
              name: process.env.STORE_ORIGIN_NAME || "NEXO 24",
              phone: process.env.STORE_ORIGIN_PHONE || "1100000000",
              email: process.env.STORE_ORIGIN_EMAIL || "pedidos@nexo24.com",
              zipcode: process.env.STORE_ORIGIN_ZIPCODE || "1888",
              street: process.env.STORE_ORIGIN_STREET || "Av. San Martin",
              street_number: process.env.STORE_ORIGIN_NUMBER || "1000",
              city: process.env.STORE_ORIGIN_CITY || "Florencio Varela",
              state: process.env.STORE_ORIGIN_STATE || "Buenos Aires",
            },
          }),
      destination,
      items: [
        {
          weight: Math.max(300, totalUnits * 300),
          height: 10,
          width: 25,
          length: 32,
          description: "Pedido NEXO 24",
          classification_id: 1,
        },
      ],
      declared_value: Number(order.total ?? 1000),
    };

    const res = await fetch(`${ZIPPIN_BASE}/shipments`, {
      method: "POST",
      headers: { Authorization: auth, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("zippin HTTP error:", res.status, errText);
      return { trackingNumber: null, labelPdfBase64: null, labelFilename: "" };
    }

    const shipment = await res.json();
    const trackingNumber = shipment.tracking_number || shipment.delivery_id || String(shipment.id);
    const labelUrl = `${ZIPPIN_BASE}/shipments/${shipment.id}/label.pdf`;

    await admin.from("orders").update({ tracking_number: trackingNumber, label_url: labelUrl }).eq("id", orderId);

    const labelPdfBase64 = await fetchLabelBase64(labelUrl, auth);

    return { trackingNumber, labelPdfBase64, labelFilename: `etiqueta-${order.id.slice(0, 8).toUpperCase()}.pdf` };
  } catch (err) {
    console.error("zippin catch:", err);
    return { trackingNumber: null, labelPdfBase64: null, labelFilename: "" };
  }
}
