import type { Dish } from "@/lib/types";

/** Etiqueta nutricional: a barra mostra a divisão das calorias (4 kcal/g P e C, 9 kcal/g G). */
export function MacroBar({ dish }: { dish: Pick<Dish, "kcal" | "protein_g" | "carbs_g" | "fat_g"> }) {
  const parts = [
    { name: "Proteína", g: dish.protein_g, kcal: dish.protein_g * 4, color: "bg-protein" },
    { name: "Carbo", g: dish.carbs_g, kcal: dish.carbs_g * 4, color: "bg-carbs" },
    { name: "Gordura", g: dish.fat_g, kcal: dish.fat_g * 9, color: "bg-fat" },
  ];
  return (
    <div>
      <div className="flex h-1.5 gap-0.5" aria-hidden>
        {parts.map((p) => <span key={p.name} className={p.color} style={{ flexGrow: p.kcal }} />)}
      </div>
      <dl className="mt-2 grid grid-cols-4 gap-2 text-xs tabular-nums">
        <div><dt className="text-muted-foreground">Calorias</dt><dd className="text-sm font-semibold">{dish.kcal}</dd></div>
        {parts.map((p) => (
          <div key={p.name}>
            <dt className="flex items-center gap-1 text-muted-foreground">
              <span className={`size-1.5 ${p.color}`} aria-hidden />{p.name}
            </dt>
            <dd className="text-sm font-semibold">{p.g} g</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
