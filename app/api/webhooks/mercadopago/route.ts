import { WebhookSignatureValidator } from "mercadopago";
import { hasPayments } from "@/lib/env";
import { nextStatus } from "@/lib/payment";
import { supabaseService } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!hasPayments) return new Response(null, { status: 503 });
  const url = new URL(request.url);
  const dataId = url.searchParams.get("data.id");
  try {
    WebhookSignatureValidator.validate({
      xSignature: request.headers.get("x-signature"),
      xRequestId: request.headers.get("x-request-id"),
      dataId,
      secret: process.env.MP_WEBHOOK_SECRET!,
    });
  } catch {
    return new Response(null, { status: 401 });
  }
  if (url.searchParams.get("type") !== "payment" || !dataId || !/^\d+$/.test(dataId))
    return new Response(null, { status: 200 });

  // O corpo da notificação não é fonte de verdade: consulta o pagamento na API.
  const response = await fetch(`https://api.mercadopago.com/v1/payments/${dataId}`, {
    headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` },
    cache: "no-store",
  });
  if (!response.ok) return new Response(null, { status: 502 }); // o Mercado Pago reenvia
  const payment = (await response.json()) as {
    status: string; external_reference: string | null; transaction_amount: number; currency_id: string;
  };
  if (!payment.external_reference) return new Response(null, { status: 200 });

  const db = supabaseService();
  const { data: order, error } = await db.from("orders").select("id,status,total_cents,mp_payment_id")
    .eq("id", payment.external_reference).maybeSingle();
  if (error) return new Response(null, { status: 500 });
  if (!order) return new Response(null, { status: 200 });

  const status = nextStatus(order, payment, dataId);
  if (status) {
    const update = await db.from("orders").update({ status, mp_payment_id: dataId })
      .eq("id", order.id).eq("status", order.status);
    if (update.error) return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 200 });
}
