import Link from "next/link";
import Image from "next/image";
import { Shirt } from "lucide-react";
import { HOME_TEAMS } from "@/lib/home-config";
import { getTeamCovers } from "@/lib/data/home";

export default async function TeamBanners() {
  const covers = await getTeamCovers(HOME_TEAMS.map((t) => t.team));
  // Solo mostramos equipos que ya tienen productos cargados
  const items = HOME_TEAMS.filter((t) => covers.has(t.team));
  if (items.length === 0) return null;

  return (
    <section className="mx-auto mt-20 max-w-4xl">
      <h2 className="mb-6 text-center text-2xl font-black tracking-tight font-[family-name:var(--font-display)]">
        Elegí tu equipo
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((t) => {
          const image = covers.get(t.team);
          return (
            <Link
              key={t.team}
              href={`/productos?team=${encodeURIComponent(t.team)}`}
              className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-zinc-900"
            >
              {image ? (
                <Image
                  src={image}
                  alt={t.team}
                  fill
                  sizes="(min-width: 640px) 400px, 100vw"
                  className="object-cover object-top transition duration-500 group-hover:scale-105"
                />
              ) : (
                <Shirt size={80} strokeWidth={0.75} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-zinc-700" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                <h3 className="text-xl font-black tracking-tight font-[family-name:var(--font-display)]">{t.team}</h3>
                <span className="rounded-full bg-lime-400 px-4 py-1.5 text-xs font-bold text-zinc-950 transition group-hover:bg-lime-300">
                  Ver más
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
