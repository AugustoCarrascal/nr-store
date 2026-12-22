import { createAdminClient } from "@/lib/supabase/admin";
import type { HeroSlide } from "@/components/shop/HeroCarousel";

export type AdminHeroSlideRow = HeroSlide & {
  id: string;
  active: boolean;
  sortOrder: number;
};

export async function getActiveHeroSlides(): Promise<HeroSlide[]> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("hero_slides")
      .select("title, subtitle, cta, href, images")
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) return [];

    return data.map((row) => ({
      title: String(row.title ?? ""),
      subtitle: String(row.subtitle ?? ""),
      cta: String(row.cta ?? "Ver más"),
      href: String(row.href ?? "/productos"),
      images: Array.isArray(row.images) ? row.images.filter(Boolean).slice(0, 3) : [],
    }));
  } catch {
    return [];
  }
}

export async function getAllHeroSlidesAdmin(): Promise<AdminHeroSlideRow[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("hero_slides")
    .select("id, title, subtitle, cta, href, images, active, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) return [];

  return data.map((row) => ({
    id: String(row.id),
    title: String(row.title ?? ""),
    subtitle: String(row.subtitle ?? ""),
    cta: String(row.cta ?? "Ver más"),
    href: String(row.href ?? "/productos"),
    images: Array.isArray(row.images) ? row.images.filter(Boolean).slice(0, 3) : [],
    active: Boolean(row.active),
    sortOrder: Number(row.sort_order ?? 0),
  }));
}
