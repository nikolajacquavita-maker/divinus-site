import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentMember } from "@/lib/members-data";
import { CAMPO, ROTULO } from "@/components/cadastro/estilos";
import { logout } from "../grupo-de-oracao/actions";
import { excluirMinhaConta } from "./actions";

export const metadata: Metadata = {
  title: "Minha conta | Divinus",
  robots: { index: false },
};

export const revalidate = 0;

export default async function MinhaContaPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const member = await getCurrentMember();
  if (!member) redirect("/grupo-de-oracao/login?next=%2Fminha-conta");
  const { erro } = await searchParams;

  return (
    <div className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
      <p className="text-xs label-caps text-accent">Olá, {member.name}</p>
      <h1 className="font-display mt-2 text-3xl">Minha conta</h1>
      <p className="mt-4 text-sm text-muted-foreground">{member.email}</p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/meus-perfis" className="border border-border px-5 py-3 text-center text-xs label-caps hover:border-accent">
          Meus perfis
        </Link>
        <Link href="/seguindo" className="border border-border px-5 py-3 text-center text-xs label-caps hover:border-accent">
          Quem eu sigo
        </Link>
        <form action={logout}>
          <button type="submit" className="w-full border border-border px-5 py-3 text-xs label-caps hover:border-accent">
            Sair
          </button>
        </form>
      </div>

      <section className="mt-16 border-t border-border pt-10">
        <h2 className="font-display text-2xl">Excluir minha conta</h2>
        <p className="mt-4 text-sm text-muted-foreground">
          Ao excluir, apagamos de vez, e sem volta, o seu cadastro (nome, e-mail, CPF e telefone) e tudo que está ligado a
          ele: seus grupos de oração, suas igrejas e perfis de líder (com as fotos), as avaliações que você escreveu e
          recebeu, quem você segue, as presenças confirmadas e o seu progresso de leitura da Bíblia.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Se você entra com o Google, a sua conta do Google não é afetada. Entrar de novo com ela criaria uma conta nova,
          vazia.
        </p>

        <form action={excluirMinhaConta} className="mt-6 space-y-4">
          <div>
            <label htmlFor="confirmacao" className={ROTULO}>
              Para confirmar, digite EXCLUIR
            </label>
            <input id="confirmacao" name="confirmacao" required autoComplete="off" className={CAMPO} />
          </div>
          {erro && <p className="text-sm text-red-500">{erro}</p>}
          <button
            type="submit"
            className="border border-red-500 px-6 py-3 text-xs label-caps text-red-500 transition-colors hover:bg-red-500 hover:text-white"
          >
            Excluir minha conta para sempre
          </button>
        </form>
      </section>
    </div>
  );
}
