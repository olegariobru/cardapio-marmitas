"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Minus, Plus, X } from "lucide-react";
import { checkout } from "@/app/actions";
import { MacroBar } from "./macro-bar";
import { Button, buttonVariants } from "./ui/button";
import { Field } from "./ui/field";
import { brl, priceCart, whatsappUrl } from "@/lib/pricing";
import { CATEGORIES, type CartLine, type Catalog, type Category, type Kit } from "@/lib/types";

const KEY = "carrinho-v2";

export function Store({ catalog, storeName, whatsapp, payments }:
  { catalog: Catalog; storeName: string; whatsapp: string; payments: boolean }) {
  const [category, setCategory] = useState<Category>("fitness");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [building, setBuilding] = useState<{ kit: Kit; picks: string[] } | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as CartLine[];
      priceCart(saved, catalog); // descarta carrinho com item que saiu do cardápio
      setCart(saved);
    } catch { /* começa vazio */ }
    setLoaded(true);
  }, [catalog]);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* sem armazenamento */ }
  }, [cart, loaded]);

  const order = cart.length ? priceCart(cart, catalog) : null;
  const visible = catalog.dishes.filter((d) => d.category === category);
  const count = cart.reduce((n, l) => n + l.qty, 0);

  function addDish(id: string) {
    setCart((c) => {
      const i = c.findIndex((l) => l.type === "dish" && l.id === id);
      return i < 0 ? [...c, { type: "dish", id, qty: 1 }]
        : c.map((l, j) => (j === i ? { ...l, qty: Math.min(50, l.qty + 1) } : l));
    });
  }
  const setQty = (i: number, qty: number) =>
    setCart((c) => (qty < 1 ? c.filter((_, j) => j !== i) : c.map((l, j) => (j === i ? { ...l, qty: Math.min(50, qty) } : l))));

  function pick(id: string, delta: 1 | -1) {
    setBuilding((b) => {
      if (!b) return b;
      if (delta === 1) return b.picks.length < b.kit.size ? { ...b, picks: [...b.picks, id] } : b;
      const i = b.picks.indexOf(id);
      return i < 0 ? b : { ...b, picks: b.picks.filter((_, j) => j !== i) };
    });
  }
  function finishKit() {
    if (!building) return;
    setCart((c) => [...c, { type: "kit", id: building.kit.id, qty: 1, dishIds: building.picks }]);
    setBuilding(null);
  }

  function pay(form: FormData) {
    setError("");
    start(async () => {
      const result = await checkout(cart, {
        name: String(form.get("name")), phone: String(form.get("phone")), address: String(form.get("address")),
      });
      if (result.url) window.location.assign(result.url);
      else setError(result.error ?? "Não foi possível iniciar o pagamento.");
    });
  }

  return (
    <>
      {catalog.kits.length > 0 && (
        <section aria-labelledby="kits" className="border-y border-border py-8">
          <h2 id="kits" className="text-2xl font-semibold">Kits semanais</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {catalog.kits.map((kit) => (
              <li key={kit.id} className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-border bg-card p-4">
                <div>
                  <h3 className="font-semibold">{kit.name}</h3>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {kit.size} marmitas por {brl(kit.price_cents)} ({brl(Math.round(kit.price_cents / kit.size))} cada)
                  </p>
                </div>
                <Button variant={building?.kit.id === kit.id ? "default" : "outline"}
                  onClick={() => setBuilding({ kit, picks: [] })}>Montar kit</Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="pratos" className="py-10">
        <h2 id="pratos" className="text-2xl font-semibold">
          {building ? `Escolha as ${building.kit.size} marmitas do ${building.kit.name}` : "Pratos"}
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-card p-1 sm:inline-grid" role="group" aria-label="Linha do cardápio">
          {(Object.keys(CATEGORIES) as Category[]).map((key) => (
            <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)}
              className="min-h-11 rounded-full px-8 font-semibold text-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
              {CATEGORIES[key]}
            </button>
          ))}
        </div>
        {visible.length === 0 && <p className="mt-4 text-muted-foreground">O cardápio desta semana ainda não foi publicado.</p>}
        <ul className="mt-6 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((dish) => {
            const picked = building?.picks.filter((id) => id === dish.id).length ?? 0;
            return (
              <li key={dish.id} className="flex flex-col gap-3">
                {dish.image_url
                  ? <img src={dish.image_url} alt={dish.name} loading="lazy" className="aspect-[3/2] w-full rounded-lg object-cover" />
                  : <div className="grid aspect-[3/2] place-items-center rounded-lg bg-border/50 text-sm text-muted-foreground">Foto do prato</div>}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold leading-snug">{dish.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{dish.description}</p>
                </div>
                <MacroBar dish={dish} />
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold tabular-nums">{brl(dish.price_cents)}</span>
                  {building ? (
                    <div className="flex items-center gap-2">
                      <Button variant="outline" aria-label={`Tirar ${dish.name}`} disabled={!picked} onClick={() => pick(dish.id, -1)}><Minus size={16} /></Button>
                      <span className="w-6 text-center tabular-nums">{picked}</span>
                      <Button variant="outline" aria-label={`Incluir ${dish.name}`} disabled={building.picks.length >= building.kit.size} onClick={() => pick(dish.id, 1)}><Plus size={16} /></Button>
                    </div>
                  ) : (
                    <Button variant="outline" onClick={() => addDish(dish.id)}>Adicionar</Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {(building || count > 0) && (
        <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card p-4">
          {building ? (
            <>
              <p className="text-sm font-medium tabular-nums" role="status">{building.picks.length} de {building.kit.size} escolhidas</p>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setBuilding(null)}>Cancelar</Button>
                <Button disabled={building.picks.length !== building.kit.size} onClick={finishKit}>Adicionar kit</Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm font-medium tabular-nums" role="status">
                {count} {count === 1 ? "item" : "itens"}, {brl(order!.total_cents)}
              </p>
              <Button onClick={() => dialog.current?.showModal()}>Ver pedido</Button>
            </>
          )}
        </div>
      )}

      <dialog ref={dialog} aria-labelledby="pedido"
        className="m-auto max-h-[90dvh] w-[min(32rem,calc(100%-2rem))] rounded-lg border border-border bg-card p-5 text-foreground backdrop:bg-black/40">
        <div className="flex items-center justify-between">
          <h2 id="pedido" className="text-xl font-semibold">Seu pedido</h2>
          <Button variant="ghost" aria-label="Fechar" onClick={() => dialog.current?.close()}><X size={20} /></Button>
        </div>
        {!order ? <p className="py-6 text-muted-foreground">Adicione um prato ou monte um kit.</p> : (
          <>
            <ul className="divide-y divide-border">
              {order.lines.map((line, i) => (
                <li key={i} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium">{line.title}</p>
                    {line.detail && <p className="text-sm text-muted-foreground">{line.detail}</p>}
                    <p className="text-sm tabular-nums">{brl(line.qty * line.unit_cents)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button variant="outline" aria-label={`Diminuir ${line.title}`} onClick={() => setQty(i, line.qty - 1)}><Minus size={16} /></Button>
                    <span className="w-6 text-center tabular-nums">{line.qty}</span>
                    <Button variant="outline" aria-label={`Aumentar ${line.title}`} onClick={() => setQty(i, line.qty + 1)}><Plus size={16} /></Button>
                  </div>
                </li>
              ))}
            </ul>
            <p className="flex justify-between border-t border-foreground py-3 text-lg font-semibold tabular-nums">
              <span>Total</span><span>{brl(order.total_cents)}</span>
            </p>
            {whatsapp
              ? <a className={buttonVariants({ variant: "outline", className: "w-full" })} target="_blank" rel="noreferrer"
                  href={whatsappUrl(whatsapp, storeName, order)}>Pedir pelo WhatsApp</a>
              : <p className="text-sm text-muted-foreground">Para liberar o pedido pelo WhatsApp, preencha NEXT_PUBLIC_WHATSAPP.</p>}
            <form action={pay} className="mt-5 grid gap-3 border-t border-border pt-4">
              <h3 className="font-semibold">Pagar online com Pix ou cartão</h3>
              <Field label="Nome" name="name" autoComplete="name" required minLength={2} maxLength={80} />
              <Field label="Telefone com DDD" name="phone" type="tel" autoComplete="tel" required minLength={10} maxLength={20} />
              <Field label="Endereço de entrega" name="address" autoComplete="street-address" required minLength={8} maxLength={200} />
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={!payments || pending}>{pending ? "Abrindo pagamento..." : "Ir para o pagamento"}</Button>
              {!payments && <p className="text-sm text-muted-foreground">Pagamento desligado: faltam as chaves do Supabase e do Mercado Pago.</p>}
            </form>
          </>
        )}
      </dialog>
    </>
  );
}
