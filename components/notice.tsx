export function Notice({ erro, ok }: { erro?: string; ok?: string }) {
  if (erro) return <p role="alert" className="mt-3 text-sm text-destructive">{erro}</p>;
  if (ok) return <p role="status" className="mt-3 text-sm text-primary">Alterações salvas.</p>;
  return null;
}
