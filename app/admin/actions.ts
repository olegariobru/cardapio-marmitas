"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, supabaseServer } from "@/lib/supabase/server";
import { ORDER_STATUS, type OrderStatus } from "@/lib/types";

const money = z.string().trim().regex(/^\d{1,5}([.,]\d{1,2})?$/)
  .transform((v) => Math.round(Number(v.replace(",", ".")) * 100)).pipe(z.number().positive());
const int = z.coerce.number().int().min(0).max(5000);
const dishSchema = z.object({
  category: z.enum(["fitness", "low_carb"]), name: z.string().trim().min(1).max(80), description: z.string().trim().max(300),
  price: money, kcal: int, protein_g: int, carbs_g: int, fat_g: int,
});
const kitSchema = z.object({ name: z.string().trim().min(1).max(80), size: z.coerce.number().int().min(2).max(40), price: money });
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

const fail = (path: string, message: string): never => redirect(`${path}?erro=${encodeURIComponent(message)}`);

export async function login(form: FormData) {
  const db = await supabaseServer();
  const { error } = await db.auth.signInWithPassword({
    email: String(form.get("email")), password: String(form.get("password")),
  });
  if (error) redirect("/admin/login?erro=credenciais");
  redirect("/admin/pedidos");
}
export async function logout() {
  await (await supabaseServer()).auth.signOut();
  redirect("/admin/login");
}

export async function saveDish(form: FormData) {
  const db = await requireAdmin();
  const parsed = dishSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail("/admin/pratos", "Confira os campos. Preço no formato 22,90.");
  const { price, ...values } = parsed.data;
  const row: Record<string, unknown> = { ...values, price_cents: price, active: form.get("active") === "on" };

  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const ext = IMAGE_TYPES[photo.type];
    if (!ext || photo.size > 3 * 1024 * 1024) return fail("/admin/pratos", "Use JPG, PNG ou WebP de até 3 MB.");
    const path = `${crypto.randomUUID()}.${ext}`;
    const upload = await db.storage.from("pratos").upload(path, photo, { contentType: photo.type });
    if (upload.error) return fail("/admin/pratos", "A foto não foi enviada.");
    row.image_url = db.storage.from("pratos").getPublicUrl(path).data.publicUrl;
  }
  const id = String(form.get("id") ?? "");
  const { error } = id ? await db.from("dishes").update(row).eq("id", id) : await db.from("dishes").insert(row);
  if (error) return fail("/admin/pratos", "O prato não foi salvo.");
  revalidatePath("/admin/pratos");
  redirect("/admin/pratos?ok=1");
}

export async function saveKit(form: FormData) {
  const db = await requireAdmin();
  const parsed = kitSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail("/admin/kits", "Confira os campos. Preço no formato 109,00.");
  const { price, ...values } = parsed.data;
  const row = { ...values, price_cents: price, active: form.get("active") === "on" };
  const id = String(form.get("id") ?? "");
  const { error } = id ? await db.from("kits").update(row).eq("id", id) : await db.from("kits").insert(row);
  if (error) return fail("/admin/kits", "O kit não foi salvo.");
  revalidatePath("/admin/kits");
  redirect("/admin/kits?ok=1");
}

export async function setOrderStatus(form: FormData) {
  const db = await requireAdmin();
  const status = String(form.get("status"));
  if (!(status in ORDER_STATUS)) return fail("/admin/pedidos", "Status inválido.");
  const { error } = await db.from("orders").update({ status: status as OrderStatus }).eq("id", String(form.get("id")));
  if (error) return fail("/admin/pedidos", "O status não foi salvo.");
  revalidatePath("/admin/pedidos");
}
