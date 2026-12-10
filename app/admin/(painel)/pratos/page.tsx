import { Notice } from "@/components/notice";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { brl } from "@/lib/pricing";
import { requireAdmin } from "@/lib/supabase/server";
import { CATEGORIES, type Dish } from "@/lib/types";
import { saveDish } from "../../actions";

function DishForm({ dish }: { dish?: Dish }) {
  return (
    <form action={saveDish} className="grid grid-cols-2 gap-3 py-4 sm:grid-cols-4">
      <input type="hidden" name="id" value={dish?.id ?? ""} />
      <Field className="col-span-2 sm:col-span-3" label="Nome" name="name" defaultValue={dish?.name} required maxLength={80} />
      <Field label="Preço (R$)" name="price" inputMode="decimal" required defaultValue={dish && (dish.price_cents / 100).toFixed(2).replace(".", ",")} />
      <label className="col-span-2 grid gap-1 text-sm font-medium sm:col-span-4">
        Linha
        <select name="category" defaultValue={dish?.category ?? "fitness"} className="min-h-11 rounded-md border border-border bg-card px-3 text-base font-normal">
          {Object.entries(CATEGORIES).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
      </label>
      <Field className="col-span-2 sm:col-span-4" label="Descrição" name="description" defaultValue={dish?.description} maxLength={300} />
      <Field label="Calorias" name="kcal" type="number" min={0} required defaultValue={dish?.kcal} />
      <Field label="Proteína (g)" name="protein_g" type="number" min={0} required defaultValue={dish?.protein_g} />
      <Field label="Carbo (g)" name="carbs_g" type="number" min={0} required defaultValue={dish?.carbs_g} />
      <Field label="Gordura (g)" name="fat_g" type="number" min={0} required defaultValue={dish?.fat_g} />
      <Field className="col-span-2 sm:col-span-4" label="Foto (até 3 MB)" name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={dish?.active ?? true} /> No cardápio
      </label>
      <Button type="submit" className="justify-self-start">Salvar prato</Button>
    </form>
  );
}

export default async function Pratos({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const db = await requireAdmin();
  const { data, error } = await db.from("dishes").select("*").order("name");
  return (
    <>
      <h1 className="text-2xl font-semibold">Pratos</h1>
      <Notice {...await searchParams} />
      {error && <Notice erro="Não foi possível carregar os pratos." />}
      <details className="mt-4 border-b border-border pb-3">
        <summary className="font-semibold text-primary">Cadastrar prato</summary>
        <DishForm />
      </details>
      {(data as Dish[] | null)?.map((dish) => (
        <details key={dish.id} className="border-b border-border py-3">
          <summary>{dish.name} ({CATEGORIES[dish.category]}), {brl(dish.price_cents)}{!dish.active && " (fora do cardápio)"}</summary>
          <DishForm dish={dish} />
        </details>
      ))}
    </>
  );
}
