import Link from "next/link";

export default async function Pedido({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  // O retorno pela URL é só informativo: quem confirma o pagamento é o webhook.
  const message = status === "approved" ? "Pagamento enviado. Vamos confirmar e preparar seu pedido."
    : status === "pending" || status === "in_process" ? "Pagamento em processamento. O Pix pode levar alguns instantes."
    : "O pagamento não foi concluído. Volte ao cardápio para tentar de novo.";
  return (
    <main className="mx-auto max-w-xl px-4 py-24">
      <h1 className="text-3xl font-semibold">Seu pedido</h1>
      <p className="mt-4 text-muted-foreground">{message}</p>
      <Link href="/" className="mt-8 inline-block font-semibold text-primary underline">Voltar ao cardápio</Link>
    </main>
  );
}
