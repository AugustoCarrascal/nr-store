"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Shirt, Sparkles } from "lucide-react";

export type HeroSlide = { title: string; subtitle: string; cta: string; href: string; images: string[] };

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 6000);
    return () => clearInterval(id);
  }, [count, paused]);

  const go = (n: number) => setIndex((n + count) % count);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Destacados NEXO 24"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative h-[420px] overflow-hidden rounded-3xl border border-lime-400/20 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black shadow-2xl shadow-black/80 md:h-[500px]"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-lime-400/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-lime-400/10 blur-3xl" />

      {slides.map((s, i) => {
        const Heading = i === 0 ? "h1" : "h2";
        const active = i === index;
        return (
          <div
            key={s.title}
            aria-hidden={!active}
            className={`absolute inset-0 flex items-center transition-all duration-700 ${
              active ? "opacity-100 scale-100" : "pointer-events-none opacity-0 scale-[0.98]"
            }`}
          >
            <div className="relative z-10 w-full px-7 sm:px-14 md:w-1/2">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-lime-400/30 bg-lime-400/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-lime-400">
                <Sparkles size={13} /> NEXO 24 · COLECCIÓN OFICIAL
              </span>
              <Heading className="text-3xl font-black uppercase leading-[1.02] tracking-tighter text-white font-[family-name:var(--font-display)] sm:text-5xl md:text-6xl">
                {s.title}
              </Heading>
              <p className="mt-4 max-w-md text-sm text-zinc-300 sm:text-base">{s.subtitle}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={s.href}
                  tabIndex={active ? 0 : -1}
                  className="inline-flex items-center gap-2 rounded-full bg-lime-400 px-8 py-3.5 text-sm font-extrabold uppercase tracking-wider text-zinc-950 shadow-lg shadow-lime-400/20 transition hover:bg-lime-300"
                >
                  {s.cta} <ArrowUpRight size={18} />
                </Link>
              </div>
            </div>

            <div className="relative hidden h-full md:block md:w-1/2">
              {s.images.length > 0 ? (
                s.images.map((src, j) => {
                  const off = j - (s.images.length - 1) / 2;
                  return (
                    <div
                      key={src}
                      className="absolute left-1/2 top-1/2 -ml-32 -mt-40 h-80 w-60 overflow-hidden rounded-2xl border border-lime-400/30 bg-zinc-900 shadow-2xl shadow-black"
                      style={{
                        transform: `translateX(${off * 115}px) translateY(${Math.abs(off) * 18}px) rotate(${off * 7}deg)`,
                        zIndex: 10 - Math.round(Math.abs(off) * 2),
                      }}
                    >
                      <Image src={src} alt="" fill sizes="240px" priority={i === 0} className="object-cover" />
                    </div>
                  );
                })
              ) : (
                <Shirt size={200} strokeWidth={0.6} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-lime-400/30" />
              )}
            </div>
          </div>
        );
      })}

      {count > 1 && (
        <>
          <button onClick={() => go(index - 1)} aria-label="Anterior" className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/10 bg-black/50 p-2.5 text-white backdrop-blur hover:border-lime-400 hover:text-lime-400">
            <ChevronLeft size={20} />
          </button>
          <button onClick={() => go(index + 1)} aria-label="Siguiente" className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/10 bg-black/50 p-2.5 text-white backdrop-blur hover:border-lime-400 hover:text-lime-400">
            <ChevronRight size={20} />
          </button>
          <div className="absolute inset-x-0 bottom-5 z-20 flex justify-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.title}
                onClick={() => setIndex(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${i === index ? "w-8 bg-lime-400" : "w-2 bg-white/30 hover:bg-white/60"}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
