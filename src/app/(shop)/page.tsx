import Link from "next/link";
import HeroCarousel, { type HeroSlide } from "@/components/shop/HeroCarousel";
import ProductCard from "@/components/shop/ProductCard";
import TeamBanners from "@/components/shop/TeamBanners";
import { getFeaturedProducts, getProducts } from "@/lib/data/products";
import { getLatestImages } from "@/lib/data/home";

export default async function HomePage() {
  const [featured, all, latest] = await Promise.all([getFeaturedProducts(), getProducts(), getLatestImages(6)]);

  // Si no hay destacados, mostramos los productos más nuevos
  const showcase = (featured.length > 0 ? featured : all).slice(0, 8);

  const slides: HeroSlide[] = [
    {
      title: "Viví la camiseta",
      subtitle: "Selecciones, clubes y ropa deportiva con envío a todo el país.",
      cta: "Ver camisetas",
      href: "/productos",
      images: latest.slice(0, 3),
    },
  ];
  const featuredImages = featured.map((p) => p.images[0]).filter((v): v is string => !!v);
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
      <div className="pt-6">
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

      <TeamBanners />
    </>
  );
}
