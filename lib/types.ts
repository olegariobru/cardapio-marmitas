export const CATEGORIES = { fitness: "Fitness", low_carb: "Low Carb" } as const;
export type Category = keyof typeof CATEGORIES;

export type Dish = {
  category: Category;
  id: string; name: string; description: string; price_cents: number;
  kcal: number; protein_g: number; carbs_g: number; fat_g: number;
  image_url: string | null; active: boolean;
};
export type Kit = { id: string; name: string; size: number; price_cents: number; active: boolean };
export type Catalog = { dishes: Dish[]; kits: Kit[] };

export type CartLine =
  | { type: "dish"; id: string; qty: number }
  | { type: "kit"; id: string; qty: number; dishIds: string[] };

export const ORDER_STATUS = {
  aguardando_pagamento: "Aguardando pagamento",
  pago: "Pago",
  pagamento_recusado: "Pagamento recusado",
  em_preparo: "Em preparo",
  entregue: "Entregue",
  cancelado: "Cancelado",
} as const;
export type OrderStatus = keyof typeof ORDER_STATUS;
