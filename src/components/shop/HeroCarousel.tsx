"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Shirt } from "lucide-react";

export type HeroSlide = { title: string; subtitle: string; cta: string; href: string; images: string[] };

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  // Avanza solo cada 6 s; se frena al pasar el mouse y si el sistema pide menos movimiento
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
      aria-label="Novedades"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative h-[380px] overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black md:h-[460px]"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_78%_35%,rgba(163,230,53,0.16),transparent)]" />

      {slides.map((s, i) => {
        const Heading = i === 0 ? "h1" : "h2";
        const active = i === index;
        return (
          <div
            key={s.title}
            aria-hidden={!active}
            className={`absolute inset-0 flex items-center transition-opacity duration-700 ${
              active ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <div className="relative z-10 w-full px-7 sm:px-14 md:w-1/2">
              <Heading className="text-3xl font-black leading-[1.05] tracking-tighter font-[family-name:var(--font-display)] sm:text-4xl md:text-5xl">
                {s.title}
              </Heading>
              <p className="mt-4 max-w-md text-zinc-400">{s.subtitle}</p>
              <Link
                href={s.href}
                tabIndex={active ? 0 : -1}
                className="mt-8 inline-block rounded-full bg-lime-400 px-8 py-3 font-bold text-zinc-950 transition hover:bg-lime-300"
              >
                {s.cta}
              </Link>
            </div>

            <div className="relative hidden h-full md:block md:w-1/2">
              {s.images.length > 0 ? (
                s.images.map((src, j) => {
                  const off = j - (s.images.length - 1) / 2;
                  return (
                    <div
                      key={src}
                      className="absolute left-1/2 top-1/2 -ml-28 -mt-36 h-72 w-56 overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-black/60"
                      style={{
                        transform: `translateX(${off * 110}px) translateY(${Math.abs(off) * 18}px) rotate(${off * 7}deg)`,
                        zIndex: 10 - Math.round(Math.abs(off) * 2),
                      }}
                    >
                      <Image src={src} alt="" fill sizes="224px" priority={i === 0} className="object-cover" />
                    </div>
                  );
                })
              ) : (
                <Shirt size={180} strokeWidth={0.6} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-zinc-700" />
              )}
            </div>
          </div>
        );
      })}

      {count > 1 && (
        <>
          <button onClick={() => go(index - 1)} aria-label="Anterior" className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-2 hover:bg-black/70">
            <ChevronLeft size={20} />
          </button>
          <button onClick={() => go(index + 1)} aria-label="Siguiente" className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-2 hover:bg-black/70">
            <ChevronRight size={20} />
          </button>
          <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.title}
                onClick={() => setIndex(i)}
                aria-label={`Ir a la diapositiva ${i + 1}`}
                className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-lime-400" : "w-2 bg-white/30 hover:bg-white/60"}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
