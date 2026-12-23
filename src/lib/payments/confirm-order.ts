import { Payment } from "mercadopago";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMpClient } from "@/lib/mercadopago";
import { createShipmentAndGetLabel } from "@/lib/shipping/create-label";
import { sendDispatchEmail } from "@/modules/notifications/dispatch-email";

export async function confirmPaymentWithMercadoPago(paymentId: string) {
  if (!paymentId) return { confirmed: false };
  const payment = await new Payment(getMpClient()).get({ id: paymentId });
  if (payment.status !== "approved" || !payment.external_reference) return { confirmed: false };

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, total")
    .eq("id", payment.external_reference)
    .maybeSingle();
  if (!order || (payment.transaction_amount ?? 0) + 1 < order.total) return { confirmed: false };

  const { data: newlyPaid, error } = await admin.rpc("mark_order_paid", {
    p_order_id: order.id,
    p_payment_id: String(payment.id),
  });
  if (error) throw error;

  if (newlyPaid) {
    let label;
    try {
      label = await createShipmentAndGetLabel(order.id);
    } catch (e) {
      console.error("confirm-order: zippin error", e);
    }

    try {
      await sendDispatchEmail(order.id, String(payment.id), label);
    } catch (e) {
      console.error("confirm-order: email error", e);
    }
  }
  return { confirmed: true, orderId: order.id };
}
