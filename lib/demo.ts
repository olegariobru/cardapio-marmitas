import type { Catalog, Category } from "./types.ts";

// Dados de exemplo, usados só enquanto o Supabase não está configurado.
// Preços e macros são fictícios: substitua pelos valores reais no painel.
const IMG: Record<number, string> = {
  1: "/dishes/sobrecoxa-primavera-fitness.webp",
  2: "/dishes/lagarto-cebola-fitness.webp",
  3: "/dishes/tilapia-espinafre-fitness.webp",
  4: "/dishes/pernil-acebolado-fitness.webp",
  5: "/dishes/frango-agridoce-fitness.webp",
  6: "/dishes/polenta-bolonhesa-fitness.webp",
  7: "/dishes/sobrecoxa-primavera-lowcarb.webp",
  8: "/dishes/lagarto-cebola-lowcarb.webp",
  9: "/dishes/tilapia-espinafre-lowcarb.webp",
  10: "/dishes/pernil-acebolado-lowcarb.webp",
  11: "/dishes/charuto-repolho-lowcarb.webp",
};

const d = (n: number, category: Category, name: string, description: string, price_cents: number,
  kcal: number, protein_g: number, carbs_g: number, fat_g: number) => ({
  id: `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`, category, name, description, price_cents,
  kcal, protein_g, carbs_g, fat_g, image_url: IMG[n] ?? null, active: true,
});

export const demoCatalog: Catalog = {
  dishes: [
    d(1, "fitness", "Sobrecoxa à primavera", "Arroz, vagem e cenoura refogadas.", 2290, 430, 34, 32, 18),
    d(2, "fitness", "Lagarto ao molho de cebola", "Purê de batata inglesa e repolho roxo refogado.", 2490, 420, 36, 34, 15),
    d(3, "fitness", "Tilápia ao molho de espinafre", "Arroz integral com brócolis e cenoura refogada.", 2590, 400, 33, 40, 11),
    d(4, "fitness", "Pernil desfiado acebolado", "Purê de batata e brócolis no vapor.", 2390, 460, 32, 45, 16),
    d(5, "fitness", "Frango agridoce com abacaxi", "Arroz integral e vagem refogada.", 2290, 410, 33, 48, 9),
    d(6, "fitness", "Polenta cremosa à bolonhesa", "Polenta cremosa com molho bolonhesa de patinho.", 2190, 440, 28, 46, 15),
    d(7, "low_carb", "Sobrecoxa à primavera", "Abobrinha refogada e repolho roxo.", 2290, 340, 33, 12, 18),
    d(8, "low_carb", "Lagarto ao molho de cebola", "Creme de espinafre, abobrinha e tomate-cereja.", 2490, 320, 35, 11, 15),
    d(9, "low_carb", "Tilápia ao molho de espinafre", "Brócolis no alho e abobrinha refogada.", 2590, 290, 34, 10, 12),
    d(10, "low_carb", "Pernil desfiado acebolado", "Purê de couve-flor e repolho roxo.", 2390, 350, 32, 13, 19),
    d(11, "low_carb", "Charuto de folha de repolho", "Recheado com carne moída e legumes.", 2290, 310, 27, 14, 16),
  ],
  kits: [
    { id: "00000000-0000-4000-9000-000000000001", name: "Kit semana", size: 5, price_cents: 10900, active: true },
    { id: "00000000-0000-4000-9000-000000000002", name: "Kit semana dupla", size: 10, price_cents: 20900, active: true },
  ],
};
