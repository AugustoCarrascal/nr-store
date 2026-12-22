import { notFound } from "next/navigation";
import AddToCart from "@/components/shop/AddToCart";
import ProductGallery from "@/components/shop/ProductGallery";
import { getProductBySlug } from "@/lib/data/products";
import { formatPrice } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return { title: product ? `${product.name} | NEXO 24` : "Producto no encontrado" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  return (
    <section className="grid gap-8 py-6 md:grid-cols-[minmax(0,440px)_1fr] md:items-start">
      <ProductGallery images={product.images} video={product.video} name={product.name} />

      <div className="space-y-6">
        <div>
          <p className="text-xs text-zinc-500">{product.team ?? product.category}</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">{product.name}</h1>
        </div>
        <p className="text-3xl font-bold text-lime-400">{formatPrice(product.price)}</p>
        <p className="text-zinc-400">{product.description}</p>
        <AddToCart product={product} />
      </div>
    </section>
  );
}
