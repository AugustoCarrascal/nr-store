import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const slides = Array.isArray(body?.slides) ? body.slides : null;
    if (!slides) {
      return NextResponse.json({ error: "Formato inválido" }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Reemplazo limpio de los slides
    const { error: delError } = await supabase
      .from("hero_slides")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");

    if (delError) {
      return NextResponse.json({ error: delError.message }, { status: 500 });
    }

    if (slides.length > 0) {
      const payload = slides.map((s: any, idx: number) => ({
        title: String(s.title ?? "").trim() || "Nuevo slide",
        subtitle: String(s.subtitle ?? "").trim(),
        cta: String(s.cta ?? "Ver más").trim() || "Ver más",
        href: String(s.href ?? "/productos").trim() || "/productos",
        images: Array.isArray(s.images) ? s.images.filter(Boolean).slice(0, 3) : [],
        sort_order: idx,
        active: Boolean(s.active ?? true),
      }));

      const { error: insError } = await supabase.from("hero_slides").insert(payload);
      if (insError) {
        return NextResponse.json({ error: insError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Error inesperado" }, { status: 500 });
  }
}
