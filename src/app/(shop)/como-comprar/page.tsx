import InfoPage from "@/components/shop/InfoPage";

export const metadata = { title: "Cómo comprar | NR STORE" };

const STEPS = [
  ["Elegí tu camiseta", "Navegá por equipo, país o categoría, o usá el buscador. Elegí tu talle."],
  ["Agregala al carrito", "Podés sumar todas las que quieras. El carrito se guarda aunque cierres la página."],
  ["Completá tus datos", "Cargá tu dirección y tu código postal. Calculamos el envío al instante."],
  ["Pagá con Mercado Pago", "Pagás de forma segura con los medios de pago que ofrece Mercado Pago."],
  ["Recibí tu pedido", "Confirmamos tu pago, preparamos el paquete y te escribimos para coordinar el envío."],
];

export default function ComoComprarPage() {
  return (
    <InfoPage title="Cómo comprar">
      <ol className="space-y-5">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lime-400 text-sm font-bold text-zinc-950">
              {i + 1}
            </span>
            <div>
              <p className="font-semibold text-white">{title}</p>
              <p className="text-zinc-400">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="text-zinc-400">¿Dudas con el talle o el pedido? Escribinos por WhatsApp o Instagram y te ayudamos.</p>
    </InfoPage>
  );
}
