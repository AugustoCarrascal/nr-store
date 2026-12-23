"use client";

import { useState } from "react";
import { Copy, ExternalLink, Mail, MessageCircle } from "lucide-react";

type Props = {
  orderId: string;
  customerName?: string | null;
  customerPhone?: string | null;
  customerEmail?: string | null;
  address?: string | null;
  postalCode?: string | null;
  city?: string | null;
  zipnovaUrl?: string | null;
};

function normalizeArPhone(raw?: string | null) {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("549")) return digits;
  if (digits.startsWith("54")) return `549${digits.slice(2)}`;
  return `549${digits.replace(/^0/, "")}`;
}

export default function OrderShippingActions({
  orderId,
  customerName,
  customerPhone,
  customerEmail,
  address,
  postalCode,
  city,
  zipnovaUrl,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState<string | null>(null);

  const phone = normalizeArPhone(customerPhone);
  const waMessage = encodeURIComponent(
    `Hola ${customerName || "cliente"}, te escribimos de Nexo 24 por tu pedido #${orderId.slice(0, 8)}.`
  );
  const waHref = phone ? `https://wa.me/${phone}?text=${waMessage}` : null;
  const zipnovaHref = zipnovaUrl || "https://app.zipnova.com.ar";

  async function handleCopyBuyerData() {
    const text = [
      `Pedido: ${orderId}`,
      `Nombre: ${customerName || "-"}`,
      `Teléfono: ${customerPhone || "-"}`,
      `Email: ${customerEmail || "-"}`,
      `Dirección: ${address || "-"}`,
      `CP: ${postalCode || "-"}`,
      `Ciudad: ${city || "-"}`,
    ].join("\n");

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleSendLabelEmail() {
    setSendingEmail(true);
    setEmailStatus(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/label/send-email`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setEmailStatus(data.error || "No se pudo enviar");
      } else {
        setEmailStatus("Seguimiento enviado");
      }
    } catch {
      setEmailStatus("Error de red");
    } finally {
      setSendingEmail(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopyBuyerData}
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-lime-400"
      >
        <Copy size={13} />
        {copied ? "Copiado" : "Copiar datos"}
      </button>

      {waHref && (
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 px-2.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-600/30"
        >
          <MessageCircle size={13} />
          WhatsApp
        </a>
      )}

      <a
        href={zipnovaHref}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/25"
      >
        <ExternalLink size={13} />
        Zipnova
      </a>

      <a
        href={`/api/admin/orders/${orderId}/label`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:border-lime-400"
      >
        Ver etiqueta
      </a>

      <button
        type="button"
        onClick={handleSendLabelEmail}
        disabled={sendingEmail || !customerEmail}
        className="inline-flex items-center gap-1.5 rounded-lg bg-lime-400/15 border border-lime-400/40 px-2.5 py-1.5 text-xs font-medium text-lime-300 hover:bg-lime-400/25 disabled:opacity-40"
      >
        <Mail size={13} />
        {sendingEmail ? "Enviando…" : "Mandar seguimiento"}
      </button>

      {emailStatus && (
        <span className="text-[11px] text-zinc-300">{emailStatus}</span>
      )}
    </div>
  );
}
