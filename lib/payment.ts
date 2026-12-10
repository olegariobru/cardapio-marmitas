import type { OrderStatus } from "./types.ts";

type Order = { status: string; total_cents: number; mp_payment_id: string | null };
type Payment = { status: string; transaction_amount: number; currency_id: string };

/** Decide o novo status do pedido, ou null para não mexer. */
export function nextStatus(order: Order, payment: Payment, paymentId: string): OrderStatus | null {
  const open = order.status === "aguardando_pagamento" || order.status === "pagamento_recusado";
  if (payment.status === "approved") {
    const matches = payment.currency_id === "BRL" && Math.round(payment.transaction_amount * 100) === order.total_cents;
    return open && matches ? "pago" : null;
  }
  if (payment.status === "rejected") return order.status === "aguardando_pagamento" ? "pagamento_recusado" : null;
  // Estorno só cancela se for do mesmo pagamento que quitou o pedido.
  if (payment.status === "refunded" || payment.status === "charged_back")
    return order.mp_payment_id === paymentId ? "cancelado" : null;
  return null;
}
