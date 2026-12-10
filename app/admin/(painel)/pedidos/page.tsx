import { Notice } from "@/components/notice";
import { Button } from "@/components/ui/button";
import { brl, type PricedLine } from "@/lib/pricing";
import { requireAdmin } from "@/lib/supabase/server";
import { ORDER_STATUS } from "@/lib/types";
import { setOrderStatus } from "../../actions";

export default async function Pedidos({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const db = await requireAdmin();
  const { data, error } = await db.from("orders").select("*").order("created_at", { ascending: false }).limit(100);
  return (
    <>
      <h1 className="text-2xl font-semibold">Pedidos pagos online</h1>
      <p className="mt-1 text-sm text-muted-foreground">Os 100 mais recentes. Pedidos pelo WhatsApp ficam na conversa.</p>
      <Notice {...await searchParams} />
      {error && <Notice erro="Não foi possível carregar os pedidos." />}
      {data?.length === 0 && <p className="mt-6 text-muted-foreground">Nenhum pedido ainda.</p>}
      <ul>
        {data?.map((order) => (
          <li key={order.id} className="grid gap-2 border-b border-border py-4">
            <p className="font-semibold">{order.customer_name}, {brl(order.total_cents)}</p>
            <p className="text-sm text-muted-foreground">
              {new Date(order.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}. {order.customer_phone}. {order.address}
            </p>
            <ul className="text-sm">
              {(order.items as PricedLine[]).map((l, i) => <li key={i}>{l.qty}x {l.title}{l.detail && `: ${l.detail}`}</li>)}
            </ul>
            <form action={setOrderStatus} className="flex flex-wrap gap-2">
              <input type="hidden" name="id" value={order.id} />
              <select name="status" defaultValue={order.status} aria-label="Status do pedido" className="min-h-11 rounded-md border border-border bg-card px-3">
                {Object.entries(ORDER_STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <Button type="submit" variant="outline">Salvar status</Button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
