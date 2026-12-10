"use server";

import { z } from "zod";
import { getCatalog } from "@/lib/data";
import { hasPayments, store } from "@/lib/env";
import { priceCart } from "@/lib/pricing";
import { supabaseService } from "@/lib/supabase/server";

const qty = z.number().int().min(1).max(50);
const cartSchema = z.array(z.discriminatedUnion("type", [
  z.object({ type: z.literal("dish"), id: z.uuid(), qty }),
  z.object({ type: z.literal("kit"), id: z.uuid(), qty, dishIds: z.array(z.uuid()).max(40) }),
])).min(1).max(30);
const customerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(10).max(20),
  address: z.string().trim().min(8).max(200),
});

export async function checkout(rawCart: unknown, rawCustomer: unknown): Promise<{ url?: string; error?: string }> {
  if (!hasPayments) return { error: "Pagamento online não configurado." };
  const cart = cartSchema.safeParse(rawCart);
  const customer = customerSchema.safeParse(rawCustomer);
  if (!cart.success || !customer.success) return { error: "Confira os dados do pedido e tente de novo." };

  let order: ReturnType<typeof priceCart>;
  try { order = priceCart(cart.data, await getCatalog()); }
  catch (e) { return { error: (e as Error).message }; }

  const db = supabaseService();
  const { data, error } = await db.from("orders").insert({
    customer_name: customer.data.name, customer_phone: customer.data.phone, address: customer.data.address,
    items: order.lines, total_cents: order.total_cents,
  }).select("id").single();
  if (error) return { error: "Não foi possível registrar o pedido." };

  const https = store.siteUrl.startsWith("https://");
  const back = `${store.siteUrl}/pedido`;
  try {
    const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        external_reference: data.id,
        items: order.lines.map((l) => ({ title: l.title, quantity: l.qty, unit_price: l.unit_cents / 100, currency_id: "BRL" })),
        back_urls: { success: back, pending: back, failure: back },
        // O Mercado Pago precisa de uma URL pública para voltar e notificar.
        ...(https && { auto_return: "approved", notification_url: `${store.siteUrl}/api/webhooks/mercadopago` }),
      }),
    });
    if (!response.ok) throw new Error(`Mercado Pago ${response.status}`);
    const preference = (await response.json()) as { init_point: string };
    return { url: preference.init_point };
  } catch (e) {
    console.error(e);
    await db.from("orders").update({ status: "cancelado" }).eq("id", data.id);
    return { error: "O Mercado Pago não respondeu. Tente de novo em instantes." };
  }
}
