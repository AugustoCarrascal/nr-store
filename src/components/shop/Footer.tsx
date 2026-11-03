import Link from "next/link";
import { Banknote, CreditCard, MapPin, Store, Truck } from "lucide-react";
import { STORE } from "@/lib/config";

const chip = "flex items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-zinc-300";

export default function Footer() {
  const whatsapp = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(STORE.whatsappMessage)}`;

  return (
    <footer className="mt-24 border-t border-white/10 bg-zinc-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <p className="text-xl font-black tracking-tighter font-[family-name:var(--font-display)]">
            NR<span className="text-lime-400"> STORE</span>
          </p>
          <p className="max-w-xs text-sm text-zinc-500">
            Camisetas de fútbol y ropa deportiva. Enviamos a todo el país.
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold">Tienda</h3>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li><Link href="/productos" className="hover:text-lime-400">Todas las camisetas</Link></li>
            <li><Link href="/productos?category=Selecciones" className="hover:text-lime-400">Selecciones</Link></li>
            <li><Link href="/productos?category=Clubes" className="hover:text-lime-400">Clubes</Link></li>
            <li><Link href="/carrito" className="hover:text-lime-400">Mi carrito</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold">Ayuda</h3>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li><Link href="/como-comprar" className="hover:text-lime-400">Cómo comprar</Link></li>
            <li><Link href="/politica-de-devolucion" className="hover:text-lime-400">Política de devolución</Link></li>
            <li><Link href="/contacto" className="hover:text-lime-400">Contacto</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold">Seguinos</h3>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li><a href={STORE.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-lime-400">Instagram</a></li>
            <li><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-lime-400">WhatsApp</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:grid-cols-2">
          <div>
            <h3 className="mb-3 text-sm font-bold">Medios de pago</h3>
            <div className="flex flex-wrap gap-2">
              <span className={chip}><CreditCard size={14} /> Tarjetas de crédito</span>
              <span className={chip}><CreditCard size={14} /> Tarjetas de débito</span>
              <span className={chip}><Banknote size={14} /> Dinero en cuenta</span>
              <span className={chip}>Mercado Pago</span>
            </div>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-bold">Medios de envío</h3>
            <div className="flex flex-wrap gap-2">
              <span className={chip}><Truck size={14} /> Envío a domicilio</span>
              <span className={chip}><Store size={14} /> Retiro en sucursal</span>
              <span className={chip}><MapPin size={14} /> Todo el país</span>
            </div>
          </div>
        </div>
      </div>

      <p className="border-t border-white/10 py-5 text-center text-xs text-zinc-600">
        © {new Date().getFullYear()} NR STORE. Todos los derechos reservados.
      </p>
    </footer>
  );
}
