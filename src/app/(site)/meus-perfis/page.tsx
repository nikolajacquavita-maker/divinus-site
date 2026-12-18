import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentMember } from "@/lib/members-data";
import { listarMeusPerfis } from "@/lib/perfis-data";

export const metadata: Metadata = {
  title: "Meus perfis | Divinus",
  robots: { index: false },
};

export const revalidate = 0;

const STATUS = { pending: "Aguardando aprovação", approved: "Publicado", rejected: "Não aprovado" };

export default async function MeusPerfisPage() {
  const member = await getCurrentMember();
  if (!member) redirect("/grupo-de-oracao/login?next=%2Fmeus-perfis");
  if (member.cadastro_completo === false) redirect("/completar-cadastro?next=%2Fmeus-perfis");

  const perfis = await listarMeusPerfis(member.id);

  return (
    <div className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
      <p className="text-xs label-caps text-accent">Olá, {member.name}</p>
      <h1 className="font-display mt-2 text-3xl">Meus perfis</h1>

      {perfis.length === 0 && (
        <p className="mt-8 text-sm text-muted-foreground">Você ainda não tem perfil de igreja nem de líder.</p>
      )}

      <div className="mt-8 space-y-3">
        {perfis.map((p) => (
          <Link key={p.id} href={`/meus-perfis/${p.id}`} className="block border border-border p-5 hover:border-accent">
            <p className="text-xs label-caps text-muted-foreground">
              {p.tipo === "igreja" ? "Igreja" : "Líder"} · {p.cidade}/{p.uf} · {STATUS[p.status]}
            </p>
            <p className="font-display mt-1 text-xl">{p.nome}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/cadastro?perfil=igreja" className="border border-border px-5 py-3 text-xs label-caps hover:border-accent">
          Cadastrar igreja
        </Link>
        <Link href="/cadastro?perfil=lider" className="border border-border px-5 py-3 text-xs label-caps hover:border-accent">
          Cadastrar pastor ou padre
        </Link>
        <Link href="/grupo-de-oracao/meus" className="border border-border px-5 py-3 text-xs label-caps hover:border-accent">
          Meus grupos
        </Link>
      </div>
    </div>
  );
}
