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

function safeHref(raw: unknown): string {
  const s = String(raw ?? "").trim();
  if (s.startsWith("/") && !s.startsWith("//")) return s.slice(0, 200);
  if (s.startsWith("https://")) return s.slice(0, 300);
  return "/productos";
}

function safeImageUrl(raw: unknown): string | null {
  const s = String(raw ?? "").trim();
  if (s.startsWith("https://") || (s.startsWith("/") && !s.startsWith("//"))) {
    return s.slice(0, 500);
  }
  return null;
}

export async function PUT(req: Request) {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  try {
    const body = await req.json();
    const slides = Array.isArray(body?.slides) ? body.slides : null;
    if (!slides || slides.length > 10) {
      return NextResponse.json({ error: "Formato inválido" }, { status: 400 });
    }

    const admin = createAdminClient();

    const { error: delError } = await admin
      .from("hero_slides")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");

    if (delError) {
      return NextResponse.json({ error: delError.message }, { status: 500 });
    }

    if (slides.length > 0) {
      const payload = slides.map((s: any, idx: number) => ({
        title: String(s.title ?? "").trim().slice(0, 120) || "Nuevo slide",
        subtitle: String(s.subtitle ?? "").trim().slice(0, 300),
        cta: String(s.cta ?? "Ver más").trim().slice(0, 50) || "Ver más",
        href: safeHref(s.href),
        images: Array.isArray(s.images)
          ? s.images.map(safeImageUrl).filter((v: string | null): v is string => !!v).slice(0, 3)
          : [],
        sort_order: idx,
        active: Boolean(s.active ?? true),
      }));

      const { error: insError } = await admin.from("hero_slides").insert(payload);
      if (insError) {
        return NextResponse.json({ error: insError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Error inesperado" }, { status: 500 });
  }
}
