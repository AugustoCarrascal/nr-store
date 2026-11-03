import InfoPage from "@/components/shop/InfoPage";

export const metadata = { title: "Política de devolución | NR STORE" };

// IMPORTANTE: este texto es un ejemplo. Editalo con las condiciones reales de tu negocio.
export default function DevolucionPage() {
  return (
    <InfoPage title="Política de devolución">
      <h2 className="text-lg font-bold text-white">Cambios por talle</h2>
      <p>
        Si el talle no es el que esperabas, escribinos por WhatsApp dentro de los 10 días de recibido el pedido. El producto
        tiene que estar sin uso y con sus etiquetas.
      </p>
      <h2 className="text-lg font-bold text-white">Productos con falla</h2>
      <p>
        Si tu camiseta llegó con un defecto o distinta a la que pediste, avisanos con fotos y lo resolvemos sin costo para vos.
      </p>
      <h2 className="text-lg font-bold text-white">Cómo pedir un cambio</h2>
      <p>Escribinos con tu número de pedido por WhatsApp o Instagram y te indicamos los pasos.</p>
    </InfoPage>
  );
}
