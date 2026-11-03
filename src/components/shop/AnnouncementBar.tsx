import { CreditCard, Truck } from "lucide-react";

export default function AnnouncementBar() {
  return (
    <div className="border-b border-white/10 bg-lime-400 text-zinc-950">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-4 py-2 text-xs font-semibold sm:gap-10">
        <span className="flex items-center gap-2">
          <Truck size={14} /> Envíos a todo el país
        </span>
        <span className="flex items-center gap-2">
          <CreditCard size={14} /> Pagá seguro con Mercado Pago
        </span>
      </div>
    </div>
  );
}
