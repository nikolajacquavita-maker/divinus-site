import Link from "next/link";
import type { Metadata } from "next";
import { exigirMembroDeGrupos } from "@/lib/exigir-membro";
import { listarMeusGrupos } from "@/lib/prayer-groups-data";
import { mudarVisibilidade, responderPedido } from "../actions";

export const metadata: Metadata = {
  title: "Meus grupos | Divinus",
  robots: { index: false },
};

export const revalidate = 0;

const STATUS = { pending: "Aguardando publicação", approved: "Publicado", rejected: "Não publicado" };
const BTN = "border px-3 py-1.5 text-xs label-caps";

export default async function MeusGruposPage() {
  const member = await exigirMembroDeGrupos("/grupo-de-oracao/meus");
  const { grupos, pedidos } = await listarMeusGrupos(member.id);

  return (
    <div className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
      <Link href="/grupo-de-oracao" className="text-xs label-caps text-muted-foreground hover:text-accent">
        ← Grupo de Oração
      </Link>
      <h1 className="font-display mt-8 text-3xl">Meus grupos</h1>

      {grupos.length === 0 && (
        <p className="mt-8 text-sm text-muted-foreground">Você ainda não cadastrou nenhum grupo.</p>
      )}

      {grupos.map((g) => {
        const doGrupo = pedidos.filter((p) => p.group_id === g.id);
        const outra = g.visibilidade === "publico" ? "privado" : "publico";
        return (
          <section key={g.id} className="mt-8 border border-border p-5">
            <p className="text-xs label-caps text-muted-foreground">
              {g.cidade}/{g.uf} · {STATUS[g.status]}
            </p>
            <p className="mt-1 text-sm">{g.endereco}</p>
            <p className="mt-1 text-xs text-accent">{g.horario}</p>
            <p className="mt-3 text-sm text-muted-foreground">
              {g.visibilidade === "publico"
                ? "Público: qualquer pessoa cadastrada vê o endereço."
                : "Privado: só quem você aprovar vê o endereço."}
            </p>
            <form action={mudarVisibilidade.bind(null, g.id, outra)} className="mt-2">
              <button className={`${BTN} border-border hover:border-accent`}>Tornar {outra === "publico" ? "público" : "privado"}</button>
            </form>

            {doGrupo.length > 0 && (
              <ul className="mt-5 space-y-3 border-t border-border pt-5">
                {doGrupo.map((p) => (
                  <li key={p.member_id} className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm">
                      {p.nome}
                      <span className="text-muted-foreground"> · {p.telefone ?? "sem telefone"}</span>
                    </p>
                    <div className="flex gap-2">
                      {p.status !== "approved" && (
                        <form action={responderPedido.bind(null, g.id, p.member_id, "approved")}>
                          <button className={`${BTN} border-accent text-accent`}>Aprovar</button>
                        </form>
                      )}
                      {p.status !== "rejected" && (
                        <form action={responderPedido.bind(null, g.id, p.member_id, "rejected")}>
                          <button className={`${BTN} border-border text-muted-foreground`}>
                            {p.status === "approved" ? "Remover acesso" : "Recusar"}
                          </button>
                        </form>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
