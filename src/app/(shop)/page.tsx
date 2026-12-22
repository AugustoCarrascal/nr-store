import Link from "next/link";
import { Sparkles } from "lucide-react";
import HeroCarousel, { type HeroSlide } from "@/components/shop/HeroCarousel";
import ProductCard from "@/components/shop/ProductCard";
import TeamBanners from "@/components/shop/TeamBanners";
import CustomerReviewsCarousel from "@/components/shop/CustomerReviewsCarousel";
import { getActiveReviews } from "@/lib/data/reviews";
import { getFeaturedProducts, getProducts } from "@/lib/data/products";
import { getLatestImages } from "@/lib/data/home";
import { getActiveHeroSlides } from "@/lib/data/hero";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [reviews, customSlides] = await Promise.all([
    getActiveReviews(),
    getActiveHeroSlides(),
  ]);
  const [featured, all, latest] = await Promise.all([
    getFeaturedProducts(),
    getProducts(),
    getLatestImages(6),
  ]);

  const showcase = (featured.length > 0 ? featured : all).slice(0, 8);

  const defaultSlides: HeroSlide[] = [
    {
      title: "Especial Navidad · NEXO 24",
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
    defaultSlides.push({
      title: "Nuestros destacados",
      subtitle: "Una selección de las camisetas del momento.",
      cta: "Ver destacados",
      href: "/#destacados",
      images: featuredImages.slice(0, 3),
    });
  }

  const slides: HeroSlide[] = customSlides.length > 0 ? customSlides : defaultSlides;

  return (
    <div className="relative overflow-x-clip">
<div className="pt-5 sm:pt-7">
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-amber-400/50 bg-gradient-to-r from-red-950/90 via-zinc-900 to-emerald-950/90 px-4 py-3.5 text-sm shadow-[0_0_25px_rgba(245,158,11,0.18)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-2 text-zinc-100">
            <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-[0_0_12px_rgba(239,68,68,0.6)]">
              <Sparkles size={12} /> Full Navidad · Tiempo limitado
            </span>
            <span className="font-bold text-amber-300">Promo Especial Fiestas:</span>
            <span className="text-xs sm:text-sm">
              Llevando <strong>2 camisetas</strong> tenés <strong>20% OFF</strong> (se aplica al pagar).
            </span>
          </div>
          <Link
            href="/productos"
            className="w-full rounded-full bg-lime-400 px-4 py-2 text-center text-xs font-black text-zinc-950 transition hover:bg-lime-300 sm:w-auto"
          >
            Armar mi dúo
          </Link>
        </div>

        <HeroCarousel slides={slides} />
      </div>

      <section id="destacados" className="mt-12 scroll-mt-32 sm:mt-16">
        <div className="mb-5 flex items-end justify-between gap-3 sm:mb-6">
          <h2 className="text-xl font-black tracking-tight text-amber-100 sm:text-2xl font-[family-name:var(--font-display)]">
            {featured.length > 0 ? "🎄 Productos destacados" : "🎄 Novedades de Navidad"}
          </h2>
          <Link href="/productos" className="shrink-0 text-xs font-semibold text-lime-400 hover:underline sm:text-sm">
            Ver todo
          </Link>
        </div>
        {showcase.length === 0 ? (
          <p className="rounded-2xl border border-white/10 py-14 text-center text-sm text-zinc-500 sm:py-16">
            Muy pronto vas a ver las primeras camisetas acá.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:gap-6">
            {showcase.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <div className="mt-10 rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-red-950/30 via-zinc-950 to-emerald-950/30 shadow-[0_0_30px_rgba(16,185,129,0.12)] sm:mt-12">
        <CustomerReviewsCarousel reviews={reviews} />
      </div>

      <TeamBanners />
    </div>
  );
}
