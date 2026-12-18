import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conta excluída | Divinus",
  robots: { index: false },
};

export default function ContaExcluidaPage() {
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="text-xs label-caps text-accent">Divinus</p>
      <h1 className="font-display mt-3 text-3xl">Sua conta foi excluída</h1>
      <p className="mt-4 text-muted-foreground">
        Seus dados foram apagados. Obrigado por ter caminhado com a gente. A porta continua aberta se quiser voltar.
      </p>
      <Link href="/" className="mt-8 inline-block border border-border px-6 py-3 text-xs label-caps hover:border-accent">
        Voltar ao início
      </Link>
    </div>
  );
}
