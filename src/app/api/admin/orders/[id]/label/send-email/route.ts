import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const { id } = await context.params;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Falta RESEND_API_KEY en el servidor" },
      { status: 500 }
    );
  }

  const supabase = createAdminClient();
  const { data: order, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !order) {
    return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 });
  }

  if (!order.customer_email) {
    return NextResponse.json(
      { error: "El pedido no tiene email de cliente" },
      { status: 400 }
    );
  }

  const origin = new URL(request.url).origin;
  const labelUrl = `${origin}/api/admin/orders/${order.id}/label`;
  const fromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

  const resendRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [order.customer_email],
      subject: `Etiqueta y seguimiento de tu compra #${String(order.id).slice(0, 8)} - Nexo 24`,
      html: `
        <p>Hola ${order.customer_name || "cliente"},</p>
        <p>Tu pedido <strong>#${String(order.id).slice(0, 8)}</strong> está en preparación.</p>
        <p>Podés ver el comprobante/etiqueta de envío acá: <a href="${labelUrl}">${labelUrl}</a></p>
      `,
    }),
  });

  if (!resendRes.ok) {
    const details = await resendRes.text();
    return NextResponse.json(
      { error: `Resend devolvió error: ${details}` },
      { status: 502 }
    );
  }

  const sent = await resendRes.json();
  return NextResponse.json({ ok: true, id: sent.id });
}
