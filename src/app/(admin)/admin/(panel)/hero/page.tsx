import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HeroManager from "@/components/admin/HeroManager";
import { getAllHeroSlidesAdmin } from "@/lib/data/hero";
import { getProducts } from "@/lib/data/products";

export const dynamic = "force-dynamic";

export default async function AdminHeroPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) {
    redirect("/admin/login"); // cambiá a tu ruta real de login si es distinta
  }

  const [slides, products] = await Promise.all([
    getAllHeroSlidesAdmin(),
    getProducts(),
  ]);

  const seen = new Set<string>();
  const catalogImages: { url: string; productName: string }[] = [];
  for (const p of products) {
    for (const url of p.images ?? []) {
      if (url && !seen.has(url)) {
        seen.add(url);
        catalogImages.push({ url, productName: p.name });
      }
    }
  }

  return <HeroManager initialSlides={slides} catalogImages={catalogImages} />;
}
