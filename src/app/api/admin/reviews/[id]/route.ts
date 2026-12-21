import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return user;
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });

  const updates: Record<string, unknown> = {};
  if (typeof body.author === "string") updates.author = body.author.trim();
  if (typeof body.city === "string") updates.city = body.city.trim();
  if (typeof body.shirt === "string") updates.shirt = body.shirt.trim();
  if (typeof body.comment === "string") updates.comment = body.comment.trim();
  if (typeof body.photo_url === "string") updates.photo_url = body.photo_url.trim();
  if (typeof body.active === "boolean") updates.active = body.active;
  if (body.rating !== undefined) {
    updates.rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
  }
  if (body.sort_order !== undefined) {
    updates.sort_order = Number(body.sort_order) || 0;
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("customer_reviews")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ review: data });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await context.params;
  const admin = createAdminClient();
  const { error } = await admin.from("customer_reviews").delete().eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
