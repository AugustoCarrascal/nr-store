import HeroManager from "@/components/admin/HeroManager";
import { getAllHeroSlidesAdmin, type AdminHeroSlideRow } from "@/lib/data/hero";
import { getFeaturedProducts, getProducts } from "@/lib/data/products";
import { getLatestImages } from "@/lib/data/home";

export const dynamic = "force-dynamic";

export default async function AdminHeroPage() {
  const [dbSlides, products, featured, latest] = await Promise.all([
    getAllHeroSlidesAdmin(),
    getProducts(),
    getFeaturedProducts(),
    getLatestImages(6),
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

  let initialSlides: AdminHeroSlideRow[] = dbSlides;

  if (initialSlides.length === 0) {
    const featuredImages = featured
      .map((p) => p.images[0])
      .filter((v): v is string => !!v);

    initialSlides = [
      {
        id: "default-1",
        title: "Especial Navidad · NEXO 24",
        subtitle:
          "Llevando 2 camisetas tenés 20% OFF. Promo por tiempo limitado con envío a todo el país.",
        cta: "Aprovechar 20% OFF",
        href: "/productos",
        images: latest.slice(0, 3),
        active: true,
        sortOrder: 0,
      },
      {
        id: "default-2",
        title: "Viví la camiseta",
        subtitle:
          "Selecciones, clubes y ropa deportiva para regalar estas fiestas.",
        cta: "Ver camisetas",
        href: "/productos",
        images: latest.slice(0, 3),
        active: true,
        sortOrder: 1,
      },
    ];

    if (featuredImages.length > 0) {
      initialSlides.push({
        id: "default-3",
        title: "Nuestros destacados",
        subtitle: "Una selección de las camisetas del momento.",
        cta: "Ver destacados",
        href: "/#destacados",
        images: featuredImages.slice(0, 3),
        active: true,
        sortOrder: 2,
      });
    }
  }

  return (
    <HeroManager initialSlides={initialSlides} catalogImages={catalogImages} />
  );
}
