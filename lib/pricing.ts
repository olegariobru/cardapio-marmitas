import { CATEGORIES, type CartLine, type Catalog, type Dish } from "./types.ts";

const label = (d: Dish) => `${d.name} (${CATEGORIES[d.category]})`;

export type PricedLine = { title: string; detail: string; qty: number; unit_cents: number };

export const brl = (cents: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);

/** Calcula o pedido a partir do catálogo. Preços enviados pelo navegador nunca são usados. */
export function priceCart(cart: CartLine[], catalog: Catalog) {
  if (cart.length === 0) throw new Error("O carrinho está vazio.");
  const dish = (id: string) => {
    const found = catalog.dishes.find((d) => d.id === id && d.active);
    if (!found) throw new Error("Um prato do carrinho saiu do cardápio. Remova-o e tente de novo.");
    return found;
  };
  const lines: PricedLine[] = cart.map((line) => {
    if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 50)
      throw new Error("Quantidade inválida.");
    if (line.type === "dish") {
      const d = dish(line.id);
      return { title: label(d), detail: "", qty: line.qty, unit_cents: d.price_cents };
    }
    const kit = catalog.kits.find((k) => k.id === line.id && k.active);
    if (!kit) throw new Error("Um kit do carrinho não está mais disponível.");
    if (line.dishIds.length !== kit.size) throw new Error(`Escolha ${kit.size} marmitas para o ${kit.name}.`);
    const counts = new Map<string, number>();
    for (const id of line.dishIds) {
      const name = label(dish(id));
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return {
      title: kit.name,
      detail: [...counts].map(([name, n]) => `${n}x ${name}`).join(", "),
      qty: line.qty,
      unit_cents: kit.price_cents,
    };
  });
  const total_cents = lines.reduce((sum, l) => sum + l.qty * l.unit_cents, 0);
  return { lines, total_cents };
}

export function whatsappUrl(phone: string, store: string, order: ReturnType<typeof priceCart>) {
  const items = order.lines.map(
    (l) => `• ${l.qty}x ${l.title} (${brl(l.qty * l.unit_cents)})${l.detail ? `\n  ${l.detail}` : ""}`,
  );
  const text = [`Olá, ${store}! Quero fazer este pedido:`, "", ...items, "", `Total: ${brl(order.total_cents)}`];
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text.join("\n"))}`;
}
