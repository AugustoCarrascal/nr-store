import { createClient } from "@/lib/supabase/server";

type Row = { team: string | null; images: string[] | null };

// Primera foto de cada equipo (del producto cargado más recientemente).
export async function getTeamCovers(teams: string[]): Promise<Map<string, string | null>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("team, images")
    .eq("active", true)
    .in("team", teams)
    .order("created_at", { ascending: false });

  const covers = new Map<string, string | null>();
  for (const r of (data ?? []) as Row[]) {
    if (!r.team) continue;
    const img = r.images?.[0] ?? null;
    if (!covers.has(r.team) || (covers.get(r.team) === null && img)) covers.set(r.team, img);
  }
  return covers;
}

// Fotos principales de los productos más nuevos (para el carrusel de la home).
export async function getLatestImages(limit = 6): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("images")
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(30);

  return ((data ?? []) as { images: string[] | null }[])
    .map((r) => r.images?.[0])
    .filter((v): v is string => !!v)
    .slice(0, limit);
}
