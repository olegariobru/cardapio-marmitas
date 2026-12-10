import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { hasSupabase } from "@/lib/env";
import { requireAdmin } from "@/lib/supabase/server";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!hasSupabase) redirect("/admin/login");
  await requireAdmin();
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <nav className="flex flex-wrap items-center gap-5 border-b border-border pb-3 font-semibold">
        <Link href="/admin/pedidos">Pedidos</Link>
        <Link href="/admin/pratos">Pratos</Link>
        <Link href="/admin/kits">Kits</Link>
        <form action={logout} className="ml-auto"><Button type="submit" variant="ghost">Sair</Button></form>
      </nav>
      <main className="py-6">{children}</main>
    </div>
  );
}
