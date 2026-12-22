import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import CartIcon from "./CartIcon";
import SantaHat24 from "./SantaHat24";

const CATEGORIES = [
  { label: "Todas las prendas", href: "/productos" },
  { label: "Selecciones", href: "/productos?category=Selecciones" },
  { label: "Clubes", href: "/productos?category=Clubes" },
  { label: "Ropa deportiva", href: "/productos?category=Ropa%20deportiva" },
];

const linkCls = "shrink-0 whitespace-nowrap px-3 py-2 " + "transition hover:text-lime-400";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-zinc-950/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3.5 md:grid md:grid-cols-[1fr_auto_1fr]">
          <form action="/productos" method="GET" className="relative order-3 w-full md:order-1 md:max-w-xs">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              name="q"
              placeholder="Buscar camiseta, club o selección…"
              aria-label="Buscar"
              className="w-full rounded-full border border-white/15 bg-zinc-900/90 py-2 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-lime-400"
            />
          </form>

          <Link
            href="/"
            className="order-1 inline-flex items-center gap-1.5 text-2xl font-black tracking-tighter text-white font-[family-name:var(--font-display)] md:order-2 md:text-3xl"
          >
            <span>NEXO</span>
            <span className="relative rounded-md bg-lime-400 px-1.5 py-0.5 text-xl leading-none text-zinc-950 md:text-2xl">
              24
              <SantaHat24 enabled={true} />
            </span>
          </Link>

          <div className="order-2 flex justify-end text-zinc-300 md:order-3">
            <CartIcon />
          </div>
        </div>

        <nav aria-label="Principal" className="flex flex-nowrap items-center justify-start gap-2 overflow-x-auto px-1 pb-3 text-xs font-semibold uppercase tracking-wider text-zinc-300 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:justify-center md:gap-7 md:overflow-visible sm:text-sm">
          <Link href="/" className={linkCls}>
            Inicio
          </Link>

          <div className="group relative">
            <Link href="/productos" className={`flex items-center gap-1 ${linkCls}`}>
              Catálogo <ChevronDown size={14} className="hidden md:block" />
            </Link>
            <div className="invisible absolute left-1/2 top-full z-50 hidden -translate-x-1/2 pt-3 group-focus-within:visible group-hover:visible md:block">
              <ul className="w-56 rounded-2xl border border-white/10 bg-zinc-900 p-2 text-xs shadow-2xl shadow-black/80">
                {CATEGORIES.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} className="block rounded-xl px-3.5 py-2.5 text-zinc-300 hover:bg-lime-400/10 hover:text-lime-400">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Link href="/como-comprar" className={linkCls}>
            Cómo comprar
          </Link>
          <Link href="/politica-de-devolucion" className={linkCls}>
            Devoluciones
          </Link>
          <Link href="/contacto" className={linkCls}>
            Contacto
          </Link>
        </nav>
      </div>
    </header>
  );
}
