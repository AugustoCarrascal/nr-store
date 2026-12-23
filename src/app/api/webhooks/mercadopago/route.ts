import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { confirmPaymentWithMercadoPago } from "@/lib/payments/confirm-order";

function validSignature(req: NextRequest, dataId: string, secret: string) {
  const signature = req.headers.get("x-signature");
  const requestId = req.headers.get("x-request-id");
  if (!signature) return false;

  const parts: Record<string, string> = {};
  for (const p of signature.split(",")) {
    const [k, ...v] = p.trim().split("=");
    parts[k] = v.join("=");
  }
  if (!parts.ts || !parts.v1) return false;

  let manifest = `id:${dataId.toLowerCase()};`;
  if (requestId) manifest += `request-id:${requestId};`;
  manifest += `ts:${parts.ts};`;

  const expected = Buffer.from(crypto.createHmac("sha256", secret).update(manifest).digest("hex"));
  const received = Buffer.from(parts.v1);
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const body = await req.json().catch(() => null);

  const type = body?.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const dataId = String(body?.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "");

  if (type !== "payment" || !dataId) return NextResponse.json({ ok: true });

  const secret = process.env.MP_WEBHOOK_SECRET?.trim();
  if (secret && !validSignature(req, url.searchParams.get("data.id") ?? dataId, secret)) {
    console.error("webhook: firma inválida", { dataId });
    return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
  }

  try {
    const result = await confirmPaymentWithMercadoPago(dataId);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("webhook:", err);
    return NextResponse.json({ error: "Error procesando el pago" }, { status: 500 });
  }
}
