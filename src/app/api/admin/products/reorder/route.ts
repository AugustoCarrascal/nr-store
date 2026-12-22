import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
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

export async function PUT(req: Request) {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  try {
    const body = await req.json();
    const ids = Array.isArray(body?.ids) ? body.ids : null;
    if (!ids || ids.length === 0 || ids.length > 500) {
      return NextResponse.json({ error: "Lista inválida" }, { status: 400 });
    }

    const cleanIds = ids
      .map((id: unknown) => String(id ?? "").trim())
      .filter((id: string) => id.length > 0 && id.length <= 100);

    if (cleanIds.length !== ids.length) {
      return NextResponse.json({ error: "IDs inválidos" }, { status: 400 });
    }

    const admin = createAdminClient();
    const results = await Promise.all(
      cleanIds.map((id: string, idx: number) =>
        admin.from("products").update({ sort_order: idx }).eq("id", id)
      )
    );

    const failed = results.find((r) => r.error);
    if (failed?.error) {
      return NextResponse.json({ error: failed.error.message }, { status: 500 });
    }

    revalidatePath("/");
    revalidatePath("/productos");
    revalidatePath("/admin/productos");

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Error inesperado";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
