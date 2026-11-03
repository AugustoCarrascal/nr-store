import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import CartIcon from "./CartIcon";

const CATEGORIES = [
  { label: "Todas las camisetas", href: "/productos" },
  { label: "Selecciones", href: "/productos?category=Selecciones" },
  { label: "Clubes", href: "/productos?category=Clubes" },
  { label: "Ropa deportiva", href: "/productos?category=Ropa%20deportiva" },
];

const linkCls = "transition hover:text-lime-400";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-zinc-950/90 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3 md:grid md:grid-cols-[1fr_auto_1fr]">
          {/* Buscador: formulario GET, navega a /productos?q=... */}
          <form action="/productos" method="GET" className="relative order-3 w-full md:order-1 md:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              name="q"
              placeholder="Buscar equipo, país o camiseta…"
              aria-label="Buscar"
              className="w-full rounded-full border border-white/15 bg-zinc-900 py-2 pl-9 pr-4 text-sm outline-none placeholder:text-zinc-500 focus:border-lime-400"
            />
          </form>

          <Link
            href="/"
            className="order-1 text-2xl font-black tracking-tighter font-[family-name:var(--font-display)] md:order-2"
          >
            NR<span className="text-lime-400"> STORE</span>
          </Link>

          <div className="order-2 flex justify-end text-zinc-300 md:order-3">
            <CartIcon />
          </div>
        </div>

        <nav aria-label="Principal" className="flex flex-wrap justify-center gap-x-7 gap-y-1 pb-3 text-sm font-medium text-zinc-300">
          <Link href="/" className={linkCls}>
            Inicio
          </Link>

          {/* Menú desplegable solo en pantallas grandes; en celular es un link directo */}
          <div className="group relative">
            <Link href="/productos" className={`flex items-center gap-1 ${linkCls}`}>
              Camisetas <ChevronDown size={14} className="hidden md:block" />
            </Link>
            <div className="invisible absolute left-1/2 top-full z-50 hidden -translate-x-1/2 pt-3 group-focus-within:visible group-hover:visible md:block">
              <ul className="w-52 rounded-xl border border-white/10 bg-zinc-900 p-2 shadow-2xl shadow-black/60">
                {CATEGORIES.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} className="block rounded-lg px-3 py-2 text-zinc-300 hover:bg-white/5 hover:text-lime-400">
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
