import { createClient } from "@/lib/supabase/server";
import { deletePerfil, setPerfilStatus } from "@/app/admin/actions-perfis";
import type { Perfil } from "@/lib/types";

export const revalidate = 0;

type Row = Perfil & { members: { name: string; email: string; cpf: string | null; telefone: string | null } | null };

const STATUS = { pending: "Pendente", approved: "Aprovado", rejected: "Rejeitado" };
const BTN = "border px-3 py-1.5 text-xs label-caps";

function PerfilCard({ perfil, igreja }: { perfil: Row; igreja?: string }) {
  return (
    <div className="grid gap-4 border border-border p-4 sm:grid-cols-[1fr_auto]">
      <div className="space-y-1">
        <p className="text-xs label-caps text-muted-foreground">
          {perfil.tipo === "igreja" ? "Igreja" : (perfil.funcao ?? "Líder")} · {perfil.cidade}/{perfil.uf} ·{" "}
          {STATUS[perfil.status]}
        </p>
        <p className="font-display text-xl">{perfil.nome}</p>
        {perfil.tipo === "lider" && (
          <p className="text-sm text-accent">
            Igreja: {igreja ?? (perfil.igreja_nome_informado ? `${perfil.igreja_nome_informado} (não cadastrada)` : "não informada")}
          </p>
        )}
        {perfil.status === "approved" && (
          <a href={`/${perfil.tipo}/${perfil.id}`} target="_blank" className="text-sm text-accent hover:underline">
            Ver página ↗
          </a>
        )}
        {perfil.endereco && <p className="text-sm">{perfil.endereco}</p>}
        {perfil.horarios && <p className="text-sm whitespace-pre-line">{perfil.horarios}</p>}
        {perfil.cnpj && <p className="text-xs text-muted-foreground">CNPJ {perfil.cnpj}</p>}
        <p className="text-sm text-muted-foreground whitespace-pre-line">{perfil.resumo}</p>
        {perfil.members && (
          <p className="pt-2 text-xs text-muted-foreground">
            Enviado por {perfil.members.name} · {perfil.members.email} · CPF {perfil.members.cpf ?? "—"} ·{" "}
            {perfil.members.telefone ?? "sem telefone"}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        {perfil.status !== "approved" && (
          <form action={setPerfilStatus.bind(null, perfil.id, "approved")}>
            <button className={`${BTN} w-full border-accent text-accent hover:bg-accent hover:text-accent-foreground`}>
              Aprovar
            </button>
          </form>
        )}
        {perfil.status !== "rejected" && (
          <form action={setPerfilStatus.bind(null, perfil.id, "rejected")}>
            <button className={`${BTN} w-full border-border text-muted-foreground hover:border-red-400 hover:text-red-400`}>
              Rejeitar
            </button>
          </form>
        )}
        <form action={deletePerfil.bind(null, perfil.id)}>
          <button className={`${BTN} w-full border-border text-muted-foreground hover:border-red-400 hover:text-red-400`}>
            Excluir
          </button>
        </form>
      </div>
    </div>
  );
}

export default async function AdminPerfisPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("perfis")
    .select("*, members(name, email, cpf, telefone)")
    .order("created_at", { ascending: false });

  const perfis = (data ?? []) as Row[];
  const nomePorId = new Map(perfis.map((p) => [p.id, p.nome]));
  const pendentes = perfis.filter((p) => p.status === "pending");
  const demais = perfis.filter((p) => p.status !== "pending");

  return (
    <div className="space-y-16">
      <div>
        <h1 className="font-display text-3xl">Igrejas e líderes</h1>
        <p className="mt-2 text-muted-foreground">Perfis enviados, aguardando ou já revisados.</p>
      </div>
      {[
        { titulo: `Pendentes (${pendentes.length})`, lista: pendentes },
        { titulo: "Revisados", lista: demais },
      ].map(({ titulo, lista }) => (
        <section key={titulo}>
          <h2 className="text-xs label-caps text-muted-foreground">{titulo}</h2>
          <div className="mt-4 space-y-4">
            {lista.length === 0 && <p className="text-sm text-muted-foreground">Nada por aqui.</p>}
            {lista.map((p) => (
              <PerfilCard key={p.id} perfil={p} igreja={p.igreja_id ? nomePorId.get(p.igreja_id) : undefined} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
