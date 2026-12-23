import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchLabelBase64 } from "@/lib/shipping/create-label";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Verificar sesión de administrador
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, label_url, tracking_number")
    .eq("id", id)
    .maybeSingle();

  if (!order?.label_url) {
    return NextResponse.json({ error: "Este pedido no tiene etiqueta PDF generada." }, { status: 404 });
  }

  const key = process.env.ZIPPIN_API_KEY?.trim();
  const secret = process.env.ZIPPIN_API_SECRET?.trim();
  if (!key || !secret) {
    return NextResponse.json({ error: "Faltan credenciales de Zippin." }, { status: 500 });
  }

  const auth = "Basic " + Buffer.from(`${key}:${secret}`).toString("base64");
  const base64 = await fetchLabelBase64(order.label_url, auth);
  if (!base64) {
    return NextResponse.json({ error: "La etiqueta todavía no está disponible. Probá en unos minutos." }, { status: 502 });
  }

  const buffer = Buffer.from(base64, "base64");
  const filename = `etiqueta-nexo24-${order.id.slice(0, 8).toUpperCase()}.pdf`;

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
    },
  });
}
