import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { hasSupabase } from "@/lib/env";
import { login } from "../actions";

export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  return (
    <main className="mx-auto max-w-sm px-4 py-24">
      <h1 className="text-2xl font-semibold">Painel da loja</h1>
      {!hasSupabase ? (
        <p className="mt-4 text-muted-foreground">Configure o Supabase no arquivo .env.local para usar o painel (veja o README).</p>
      ) : (
        <form action={login} className="mt-6 grid gap-4">
          <Field label="E-mail" name="email" type="email" autoComplete="username" required />
          <Field label="Senha" name="password" type="password" autoComplete="current-password" required />
          {erro && <p role="alert" className="text-sm text-destructive">
            {erro === "sem-acesso" ? "Esta conta não tem acesso ao painel." : "E-mail ou senha incorretos."}
          </p>}
          <Button type="submit">Entrar</Button>
        </form>
      )}
    </main>
  );
}
