import { Store } from "@/components/store";
import { getCatalog } from "@/lib/data";
import { hasPayments, hasSupabase, store } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function Home() {
  const catalog = await getCatalog();
  return (
    <main className="mx-auto max-w-6xl px-4">
      {!hasSupabase && (
        <p className="border-b border-border py-2 text-sm text-muted-foreground">
          Modo de demonstração: pratos, preços e macros são exemplos.
        </p>
      )}
      <header className="grid gap-4 py-12 md:grid-cols-[2fr_1fr] md:items-end md:py-20">
        <div>
          <p className="inline-block rounded-full bg-highlight px-3 py-1 text-sm font-semibold">{store.name}</p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.05] md:text-6xl">Marmitas fit com a conta feita no rótulo</h1>
        </div>
        <p className="max-w-prose text-muted-foreground">
          Marmitas de aproximadamente 300 g, nas linhas Fitness e Low Carb. Escolha avulso ou monte o kit da semana.
        </p>
      </header>
      <Store catalog={catalog} storeName={store.name} whatsapp={store.whatsapp} payments={hasPayments} />
    </main>
  );
}
