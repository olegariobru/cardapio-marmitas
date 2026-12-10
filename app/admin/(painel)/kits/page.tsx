import { Notice } from "@/components/notice";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { requireAdmin } from "@/lib/supabase/server";
import type { Kit } from "@/lib/types";
import { saveKit } from "../../actions";

function KitForm({ kit }: { kit?: Kit }) {
  return (
    <form action={saveKit} className="grid gap-3 py-4 sm:grid-cols-3">
      <input type="hidden" name="id" value={kit?.id ?? ""} />
      <Field label="Nome" name="name" defaultValue={kit?.name} required maxLength={80} />
      <Field label="Quantidade de marmitas" name="size" type="number" min={2} max={40} defaultValue={kit?.size} required />
      <Field label="Preço do kit (R$)" name="price" inputMode="decimal" required defaultValue={kit && (kit.price_cents / 100).toFixed(2).replace(".", ",")} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={kit?.active ?? true} /> Disponível
      </label>
      <Button type="submit" className="justify-self-start">Salvar kit</Button>
    </form>
  );
}

export default async function Kits({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const db = await requireAdmin();
  const { data, error } = await db.from("kits").select("*").order("size");
  return (
    <>
      <h1 className="text-2xl font-semibold">Kits</h1>
      <Notice {...await searchParams} />
      {error && <Notice erro="Não foi possível carregar os kits." />}
      {(data as Kit[] | null)?.map((kit) => <div key={kit.id} className="border-b border-border"><KitForm kit={kit} /></div>)}
      <h2 className="mt-8 font-semibold">Novo kit</h2>
      <KitForm />
    </>
  );
}
