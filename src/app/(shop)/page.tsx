import Link from "next/link";
import { Sparkles } from "lucide-react";
import HeroCarousel, { type HeroSlide } from "@/components/shop/HeroCarousel";
import ProductCard from "@/components/shop/ProductCard";
import TeamBanners from "@/components/shop/TeamBanners";
import CustomerReviewsCarousel from "@/components/shop/CustomerReviewsCarousel";
import { getFeaturedProducts, getProducts } from "@/lib/data/products";
import { getLatestImages } from "@/lib/data/home";

export default async function HomePage() {
  const [featured, all, latest] = await Promise.all([
    getFeaturedProducts(),
    getProducts(),
    getLatestImages(6),
  ]);

  const showcase = (featured.length > 0 ? featured : all).slice(0, 8);

  const slides: HeroSlide[] = [
    {
      title: "Especial Fiestas · NEXO 24",
      subtitle: "Llevando 2 camisetas tenés 20% OFF. Promo por tiempo limitado con envío a todo el país.",
      cta: "Aprovechar 20% OFF",
      href: "/productos",
      images: latest.slice(0, 3),
    },
    {
      title: "Viví la camiseta",
      subtitle: "Selecciones, clubes y ropa deportiva para regalar estas fiestas.",
      cta: "Ver camisetas",
      href: "/productos",
      images: latest.slice(0, 3),
    },
  ];

  const featuredImages = featured
    .map((p) => p.images[0])
    .filter((v): v is string => !!v);
  if (featuredImages.length > 0) {
    slides.push({
      title: "Nuestros destacados",
      subtitle: "Una selección de las camisetas del momento.",
      cta: "Ver destacados",
      href: "/#destacados",
      images: featuredImages.slice(0, 3),
    });
  }

  return (
    <>
      <div className="pt-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-gradient-to-r from-red-950/85 via-zinc-900 to-emerald-950/85 px-4 py-3 text-sm shadow-lg shadow-emerald-950/30">
          <div className="flex flex-wrap items-center gap-2 text-zinc-100">
            <span className="inline-flex items-center gap-1 rounded-full bg-red-600/90 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white">
              <Sparkles size={12} /> Tiempo limitado
            </span>
            <span className="font-bold text-amber-300">Promo Especial Fiestas:</span>
            <span>
              Llevando <strong>2 camisetas</strong> tenés <strong>20% OFF</strong> (se aplica en el checkout).
            </span>
          </div>
          <Link
            href="/productos"
            className="rounded-full bg-lime-400 px-3.5 py-1.5 text-xs font-black text-zinc-950 transition hover:bg-lime-300"
          >
            Armar mi dúo
          </Link>
        </div>

        <HeroCarousel slides={slides} />
      </div>

      <section id="destacados" className="mt-16 scroll-mt-32">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-black tracking-tight font-[family-name:var(--font-display)]">
            {featured.length > 0 ? "Productos destacados" : "Novedades"}
          </h2>
          <Link href="/productos" className="text-sm text-lime-400 hover:underline">
            Ver todo
          </Link>
        </div>
        {showcase.length === 0 ? (
          <p className="rounded-2xl border border-white/10 py-16 text-center text-zinc-500">
            Muy pronto vas a ver las primeras camisetas acá.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
            {showcase.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <div className="mt-12 rounded-3xl border border-emerald-500/20 bg-gradient-to-b from-red-950/20 via-zinc-950 to-emerald-950/20">
        <CustomerReviewsCarousel />
      </div>

      <TeamBanners />
    </>
  );
}
