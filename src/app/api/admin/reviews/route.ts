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

export async function GET() {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("customer_reviews")
    .select("id, author, city, shirt, comment, photo_url, rating, active, sort_order, created_at")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ reviews: data ?? [] });
}

export async function POST(req: Request) {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const author = String(body?.author ?? "").trim();
  const city = String(body?.city ?? "").trim();
  const shirt = String(body?.shirt ?? "").trim();
  const comment = String(body?.comment ?? "").trim();
  const photoUrl = String(body?.photo_url ?? "").trim();
  const rating = Math.min(5, Math.max(1, Number(body?.rating ?? 5) || 5));
  const active = body?.active !== false;
  const sortOrder = Number(body?.sort_order ?? 0) || 0;

  if (!author || !comment || !photoUrl) {
    return NextResponse.json(
      { error: "Completá nombre, opinión y foto." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("customer_reviews")
    .insert({
      author,
      city,
      shirt,
      comment,
      photo_url: photoUrl,
      rating,
      active,
      sort_order: sortOrder,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ review: data }, { status: 201 });
}
