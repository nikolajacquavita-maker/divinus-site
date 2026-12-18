import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentMember } from "@/lib/members-data";
import { getMinhaAgenda } from "@/lib/perfis-data";
import { formatarData } from "@/components/perfil/PaginaPerfil";

export const metadata: Metadata = {
  title: "Quem eu sigo | Divinus",
  robots: { index: false },
};

export const revalidate = 0;

function quando(e: { data: string | null; horario: string | null; local: string | null }) {
  return [e.data && formatarData(e.data), e.horario, e.local].filter(Boolean).join(" · ");
}

export default async function SeguindoPage() {
  const member = await getCurrentMember();
  if (!member) redirect("/grupo-de-oracao/login?next=%2Fseguindo");

  const agenda = await getMinhaAgenda(member.id);

  return (
    <div className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
      <p className="text-xs label-caps text-accent">Olá, {member.name}</p>
      <h1 className="font-display mt-2 text-3xl">Quem eu sigo</h1>

      <section className="mt-10">
        <h2 className="text-xs label-caps text-muted-foreground">Eventos em que confirmei presença</h2>
        {agenda.eventos.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">Você ainda não confirmou presença em nenhum evento.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {agenda.eventos.map((e) => (
              <li key={e.id} className="border border-border p-4">
                <p className="font-display text-lg">{e.titulo}</p>
                {quando(e) && <p className="text-xs label-caps text-accent">{quando(e)}</p>}
                <Link href={`/${e.perfil_tipo}/${e.perfil_id}`} className="mt-1 block text-sm text-muted-foreground hover:text-accent">
                  {e.perfil_nome}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-xs label-caps text-muted-foreground">Perfis que eu sigo</h2>
        {agenda.seguindo.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Você ainda não segue ninguém.{" "}
            <Link href="/buscar" className="text-accent hover:underline">
              Buscar igrejas e pastores
            </Link>
          </p>
        ) : (
          <ul className="mt-4 space-y-4">
            {agenda.seguindo.map((p) => (
              <li key={p.id} className="border border-border p-4">
                <Link href={`/${p.tipo}/${p.id}`} className="flex items-center gap-3 hover:text-accent">
                  {p.foto_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.foto_url} alt="" className={`h-12 w-12 object-cover ${p.tipo === "lider" ? "rounded-full" : ""}`} />
                  )}
                  <span>
                    <span className="font-display block text-lg">{p.nome}</span>
                    <span className="text-xs label-caps text-muted-foreground">
                      {p.tipo === "igreja" ? "Igreja" : "Líder"} · {p.cidade}/{p.uf}
                    </span>
                  </span>
                </Link>
                {p.proximos.length > 0 && (
                  <ul className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
                    {p.proximos.map((e) => (
                      <li key={e.id}>
                        {e.titulo} <span className="text-muted-foreground">· {quando(e)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
