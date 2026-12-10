import "server-only";
import { demoCatalog } from "./demo";
import { hasSupabase } from "./env";
import { supabaseServer } from "./supabase/server";
import type { Catalog, Dish, Kit } from "./types";

export async function getCatalog(): Promise<Catalog> {
  if (!hasSupabase) return demoCatalog;
  const db = await supabaseServer();
  const [dishes, kits] = await Promise.all([
    db.from("dishes").select("*").eq("active", true).order("name"),
    db.from("kits").select("*").eq("active", true).order("size"),
  ]);
  if (dishes.error || kits.error) throw new Error("Não foi possível carregar o cardápio.");
  return { dishes: dishes.data as Dish[], kits: kits.data as Kit[] };
}
