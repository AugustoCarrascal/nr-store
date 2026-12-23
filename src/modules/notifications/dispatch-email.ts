import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatPrice } from "@/lib/utils";
import type { GeneratedLabel } from "@/lib/shipping/create-label";

export async function sendDispatchEmail(orderId: string, mpPaymentId?: string, label?: GeneratedLabel) {
  const apiKey = process.env.RESEND_API_KEY;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  const fromEmail = process.env.RESEND_FROM_EMAIL || "Nexo 24 Pedidos <onboarding@resend.dev>";
  if (!apiKey) return;

  const admin = createAdminClient();
  const { data: order } = await admin.from("orders").select("*").eq("id", orderId).maybeSingle();
  if (!order) return;

  const { data: items } = await admin
    .from("order_items")
    .select("product_name, size, quantity, unit_price")
    .eq("order_id", orderId);
  const shortId = order.id.slice(0, 8).toUpperCase();
  const tracking = label?.trackingNumber || order.tracking_number;

  const rows = (items ?? [])
    .map(
      (i) =>
        `<tr><td style="padding:8px;border-bottom:1px solid #27272a">${i.product_name}</td><td style="padding:8px;border-bottom:1px solid #27272a;color:#84cc16;font-weight:bold">${i.size}</td><td style="padding:8px;border-bottom:1px solid #27272a">${i.quantity}</td><td style="padding:8px;border-bottom:1px solid #27272a">${formatPrice(i.unit_price * i.quantity)}</td></tr>`
    )
    .join("");

  const resend = new Resend(apiKey);

  if (adminEmail) {
    const resAdmin = await resend.emails.send({
      from: fromEmail,
      to: [adminEmail],
      subject: `🟢 Pedido #${shortId} PAGADO · ${label?.labelPdfBase64 ? "ETIQUETA PDF ADJUNTA" : order.shipping_service}`,
      ...(label?.labelPdfBase64 ? { attachments: [{ filename: label.labelFilename, content: label.labelPdfBase64 }] } : {}),
      html: `<div style="font-family:Arial,sans-serif;background:#09090b;color:#f4f4f5;padding:24px;border-radius:12px">
        <h2 style="color:#84cc16;margin:0 0 8px">NUEVA VENTA CONFIRMADA — NEXO 24</h2>
        <p>Pedido <strong>#${shortId}</strong> ${mpPaymentId ? `· Pago MP #${mpPaymentId}` : ""}</p>
        ${label?.labelPdfBase64 ? `<p style="background:#1a2e05;border:1px solid #84cc16;padding:12px;border-radius:8px;color:#d9f99d">🖨️ <strong>Ticket PDF adjunto (${label.labelFilename})</strong> listo para imprimir y pegar.</p>` : ""}
        <div style="background:#18181b;padding:16px;border-radius:8px;margin:16px 0">
          <p><strong>Transporte:</strong> ${order.shipping_service ?? "-"}</p>
          ${tracking ? `<p><strong>Seguimiento:</strong> <span style="color:#84cc16">${tracking}</span></p>` : ""}
          <p><strong>Destinatario:</strong> ${order.customer_name ?? "-"} (${order.customer_phone ?? "-"})</p>
          <p><strong>Dirección:</strong> ${order.address ?? "-"} (CP ${order.postal_code ?? "-"})</p>
          ${order.notes ? `<p><strong>Notas / DNI:</strong> ${order.notes}</p>` : ""}
        </div>
        <table style="width:100%;border-collapse:collapse;text-align:left"><thead><tr style="color:#a1a1aa"><th>Producto</th><th>Talle</th><th>Cant.</th><th>Subtotal</th></tr></thead><tbody>${rows}</tbody></table>
        <p style="font-size:18px;margin-top:16px">Total cobrado: <strong style="color:#84cc16">${formatPrice(order.total ?? 0)}</strong></p>
      </div>`,
    });
    if (resAdmin.error) console.error("resend admin error:", resAdmin.error);
  }

  if (order.customer_email) {
    const resCustomer = await resend.emails.send({
      from: fromEmail,
      to: [order.customer_email],
      subject: `Confirmación de compra #${shortId} — Nexo 24`,
      html: `<div style="font-family:Arial,sans-serif;background:#09090b;color:#f4f4f5;padding:24px;border-radius:12px">
        <h2 style="color:#84cc16;margin:0 0 8px">¡Gracias por tu compra en Nexo 24!</h2>
        <p>Confirmamos el pago de tu pedido <strong>#${shortId}</strong>.</p>
        <div style="background:#18181b;padding:16px;border-radius:8px;margin:16px 0">
          <p><strong>Envío:</strong> ${order.shipping_service ?? "-"}</p>
          ${tracking ? `<p><strong>Código de seguimiento:</strong> <span style="color:#84cc16">${tracking}</span></p>` : "<p>Te vamos a avisar apenas se asigne el seguimiento.</p>"}
          <p><strong>Dirección de entrega:</strong> ${order.address ?? "-"} (CP ${order.postal_code ?? "-"})</p>
        </div>
        <table style="width:100%;border-collapse:collapse;text-align:left"><thead><tr style="color:#a1a1aa"><th>Producto</th><th>Talle</th><th>Cant.</th><th>Subtotal</th></tr></thead><tbody>${rows}</tbody></table>
        <p style="font-size:18px;margin-top:16px">Total pagado: <strong style="color:#84cc16">${formatPrice(order.total ?? 0)}</strong></p>
      </div>`,
    });
    if (resCustomer.error) console.error("resend customer error:", resCustomer.error);
  }
}
