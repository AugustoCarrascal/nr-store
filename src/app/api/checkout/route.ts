import { NextResponse } from "next/server";
import { Preference } from "mercadopago";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMpClient, getSiteUrl } from "@/lib/mercadopago";
import { quoteShipping } from "@/lib/shipping";
import { getSubtotal, parseLines, parsePostalCode } from "@/lib/checkout/validate";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function extractOrderId(data: unknown): string | null {
  if (typeof data === "string" && data.trim()) return data.trim();
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (typeof obj.id === "string" && obj.id.trim()) return obj.id.trim();
    if (typeof obj.order_id === "string" && obj.order_id.trim()) return obj.order_id.trim();
  }
  return null;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });

  const lines = parseLines(body.items);
  const postalCode = parsePostalCode(body.customer?.postalCode);
  if (!lines) return NextResponse.json({ error: "INVALID_CART" }, { status: 400 });
  if (!postalCode) return NextResponse.json({ error: "Código postal inválido." }, { status: 400 });

  const name = clip(body.customer?.name, 80);
  const email = clip(body.customer?.email, 120);
  const phone = clip(body.customer?.phone, 30);
  const dni = clip(body.customer?.dni, 20);
  const address = clip(body.customer?.address, 160);
  const notes = clip(body.customer?.notes, 200);

  if (name.length < 2) return NextResponse.json({ error: "Ingresá tu nombre." }, { status: 400 });
  if (!EMAIL.test(email)) return NextResponse.json({ error: "Email inválido." }, { status: 400 });
  if (phone.replace(/\D/g, "").length < 8) return NextResponse.json({ error: "Teléfono inválido." }, { status: 400 });
  if (address.length < 4) return NextResponse.json({ error: "Ingresá la dirección o sucursal de envío." }, { status: 400 });

  const subtotal = await getSubtotal(lines);
  if (subtotal === null) return NextResponse.json({ error: "INVALID_CART" }, { status: 400 });

  let option;
  try {
    const units = lines.reduce((a, l) => a + l.quantity, 0);
    const options = await quoteShipping({ postalCode, units, subtotal });
    option = options.find((o) => o.id === body.shippingOptionId);
  } catch {
    return NextResponse.json({ error: "No pudimos validar el envío. Probá de nuevo." }, { status: 502 });
  }
  if (!option) return NextResponse.json({ error: "Elegí una opción de envío." }, { status: 400 });

  const fullNotes = [dni ? `DNI: ${dni}` : "", notes].filter(Boolean).join(" · ") || null;
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("create_order", {
    p_source: "online",
    p_status: "pending",
    p_channel: "web",
    p_customer_name: name,
    p_customer_email: email,
    p_customer_phone: phone,
    p_postal_code: postalCode,
    p_address: address,
    p_shipping_cost: option.price,
    p_shipping_service: `${option.carrier} · ${option.service}`,
    p_notes: fullNotes,
    p_items: lines.map((l) => ({ product_id: l.productId, size: l.size, quantity: l.quantity })),
    p_allow_price_override: false,
  });

  const orderId = extractOrderId(data);
  if (error || !orderId) {
    return NextResponse.json({ error: error?.message ?? "No pudimos crear el pedido." }, { status: 409 });
  }

  await admin
    .from("orders")
    .update({ shipping_meta: option.meta ?? { provider: "fallback" } })
    .eq("id", orderId);

  try {
    const { data: items } = await admin
      .from("order_items")
      .select("product_name, size, quantity, unit_price")
      .eq("order_id", orderId);

    const mpItems = (items ?? [])
      .filter((i) => Number(i.unit_price) > 0 && Number(i.quantity) > 0)
      .map((i, idx) => ({
        id: `${orderId}-${idx}`,
        title: i.size ? `${i.product_name} - Talle ${i.size}` : String(i.product_name),
        quantity: Number(i.quantity),
        unit_price: Number(i.unit_price),
        currency_id: "ARS",
      }));

    if (mpItems.length === 0 && subtotal > 0) {
      mpItems.push({
        id: `${orderId}-subtotal`,
        title: "Productos NEXO 24",
        quantity: 1,
        unit_price: Number(subtotal),
        currency_id: "ARS",
      });
    }

    if (option.price > 0) {
      mpItems.push({
        id: `${orderId}-envio`,
        title: `Envío ${option.carrier}`,
        quantity: 1,
        unit_price: Number(option.price),
        currency_id: "ARS",
      });
    }

    const site = getSiteUrl();
    const isPublic = site.startsWith("https://");
    const back = `${site}/checkout/resultado`;

    const preference = await new Preference(getMpClient()).create({
      body: {
        items: mpItems,
        payer: { name, email },
        back_urls: { success: back, pending: back, failure: back },
        ...(isPublic ? { auto_return: "approved" as const, notification_url: `${site}/api/webhooks/mercadopago` } : {}),
        external_reference: String(orderId),
        statement_descriptor: "NEXO 24",
      },
    });
    if (!preference.init_point) throw new Error("Sin link de pago");
    return NextResponse.json({ url: preference.init_point, orderId });
  } catch (err: unknown) {
    await admin.rpc("cancel_order", { p_order_id: orderId });
    return NextResponse.json(
      { error: `Error Mercado Pago: ${err instanceof Error ? err.message : "desconocido"}` },
      { status: 502 }
    );
  }
}
