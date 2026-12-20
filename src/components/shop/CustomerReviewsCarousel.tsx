"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Sparkles, Star } from "lucide-react";

export type ReviewItem = {
  id: string;
  author: string;
  city: string;
  shirt: string;
  comment: string;
  photoUrl: string;
  rating?: number;
};

const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: "1",
    author: "Matías R.",
    city: "Quilmes",
    shirt: "Titular Selección 2026",
    comment: "Llegó al toque, la tela es un lujo y aprovechamos el 20% llevando dos con mi hermano.",
    photoUrl: "/window.svg",
    rating: 5,
  },
  {
    id: "2",
    author: "Camila G.",
    city: "CABA",
    shirt: "Alternativa Club",
    comment: "El bordado y el calce quedaron impecables. Volvemos a pedir para las fiestas.",
    photoUrl: "/globe.svg",
    rating: 5,
  },
];

export default function CustomerReviewsCarousel({
  reviews = DEFAULT_REVIEWS,
}: {
  reviews?: ReviewItem[];
}) {
  const [index, setIndex] = useState(0);
  if (!reviews.length) return null;

  const current = reviews[index % reviews.length];
  const prev = () => setIndex((i) => (i - 1 + reviews.length) % reviews.length);
  const next = () => setIndex((i) => (i + 1) % reviews.length);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Sparkles size={13} /> Promo Especial Fiestas · NEXO 24
          </span>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-white">
            Lo que dice la gente (con fotos reales)
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Opinión anterior"
            className="rounded-full border border-white/15 bg-zinc-900 p-2 text-zinc-200 hover:border-lime-400"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Siguiente opinión"
            className="rounded-full border border-white/15 bg-zinc-900 p-2 text-zinc-200 hover:border-lime-400"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid gap-6 overflow-hidden rounded-2xl border border-emerald-500/25 bg-zinc-900/80 p-5 md:grid-cols-12">
        <div className="relative min-h-64 overflow-hidden rounded-xl border border-white/10 bg-zinc-950 md:col-span-5">
          <Image
            src={current.photoUrl}
            alt={`Camiseta de ${current.author}`}
            fill
            sizes="(max-width: 768px) 100vw, 40vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-between md:col-span-7">
          <div>
            <div className="flex items-center gap-1 text-amber-400">
              {Array.from({ length: current.rating ?? 5 }).map((_, idx) => (
                <Star key={idx} size={16} fill="currentColor" />
              ))}
            </div>
            <p className="mt-4 text-lg font-medium text-zinc-100">
              “{current.comment}”
            </p>
          </div>
          <div className="mt-6 border-t border-white/10 pt-4 text-sm text-zinc-400">
            <p className="font-bold text-white">{current.author}</p>
            <p>
              {current.city} · {current.shirt}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
