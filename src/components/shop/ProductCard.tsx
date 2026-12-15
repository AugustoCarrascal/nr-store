import Link from "next/link";
import Image from "next/image";
import { Shirt } from "lucide-react";
import { SIZES, type Product } from "@/types";
import { formatPrice } from "@/lib/utils";

export default function ProductCard({ product }: { product: Product }) {
  const totalStock = Object.values(product.stock).reduce((a, b) => a + b, 0);
  const hasSecondImage = Boolean(product.images[1]);

  return (
    <Link
      href={`/productos/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/90 transition duration-300 hover:-translate-y-1 hover:border-lime-400/70 hover:shadow-xl hover:shadow-lime-400/10"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-zinc-800 to-zinc-950">
        {product.images[0] ? (
          <>
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className={`object-cover transition duration-500 ${
                hasSecondImage ? "group-hover:opacity-0" : "group-hover:scale-105"
              }`}
            />
            {hasSecondImage && (
              <Image
                src={product.images[1]}
                alt={`${product.name} vista alternativa`}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover opacity-0 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="flex h-full items-center justify-center">
            <Shirt size={96} strokeWidth={1} className="text-zinc-600 transition group-hover:text-lime-400" />
          </div>
        )}

        {totalStock === 0 ? (
          <span className="absolute left-3 top-3 rounded-full bg-red-500/95 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
            Agotado
          </span>
        ) : totalStock <= 3 ? (
          <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-zinc-950">
            Últimas {totalStock} u.
          </span>
        ) : product.featured ? (
          <span className="absolute left-3 top-3 rounded-full bg-lime-400 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-zinc-950">
            Destacado
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {product.team ?? product.category}
          </p>
          <h3 className="mt-0.5 font-bold leading-snug text-white transition group-hover:text-lime-300">
            {product.name}
          </h3>
        </div>

        <div className="space-y-2.5">
          <p className="text-xl font-black tracking-tight text-lime-400">
            {formatPrice(product.price)}
          </p>

          {/* Indicador rápido de talles disponibles */}
          <div className="flex flex-wrap gap-1">
            {SIZES.map((s) => {
              const available = (product.stock[s] ?? 0) > 0;
              return (
                <span
                  key={s}
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    available
                      ? "border border-white/15 bg-zinc-800 text-zinc-200"
                      : "border border-white/5 bg-zinc-950/50 text-zinc-600 line-through"
                  }`}
                >
                  {s}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </Link>
  );
}
