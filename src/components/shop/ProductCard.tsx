import Link from "next/link";
import Image from "next/image";
import { Shirt } from "lucide-react";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/utils";

export default function ProductCard({ product }: { product: Product }) {
  const totalStock = Object.values(product.stock).reduce((a, b) => a + b, 0);

  return (
    <Link
      href={`/productos/${product.slug}`}
      className="group block overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 transition hover:border-lime-400/60"
    >
      <div className="relative aspect-[4/5] bg-gradient-to-br from-zinc-800 to-zinc-950">
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Shirt size={96} strokeWidth={1} className="text-zinc-600 transition group-hover:text-lime-400" />
          </div>
        )}
        {totalStock === 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-red-500/90 px-3 py-1 text-xs font-bold">
            Sin stock
          </span>
        )}
      </div>

      <div className="space-y-1 p-4">
        <p className="text-xs text-zinc-500">{product.team ?? product.category}</p>
        <h3 className="font-semibold leading-tight">{product.name}</h3>
        <p className="text-lg font-bold text-lime-400">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}
