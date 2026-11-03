import { MessageCircle } from "lucide-react";
import InfoPage from "@/components/shop/InfoPage";
import { STORE } from "@/lib/config";

export const metadata = { title: "Contacto | NR STORE" };

export default function ContactoPage() {
  const whatsapp = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(STORE.whatsappMessage)}`;

  return (
    <InfoPage title="Contacto">
      <p>Escribinos por el canal que prefieras y te respondemos lo antes posible.</p>
      <div className="flex flex-wrap gap-3">
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-bold text-zinc-950 hover:brightness-110"
        >
          <MessageCircle size={18} /> WhatsApp
        </a>
        <a
          href={STORE.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-white/20 px-6 py-3 font-semibold hover:border-lime-400"
        >
          Instagram
        </a>
      </div>
    </InfoPage>
  );
}
