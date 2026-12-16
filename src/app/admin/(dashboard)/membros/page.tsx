import { createClient } from "@/lib/supabase/server";
import { deleteMember, setMemberStatus } from "@/app/admin/actions-grupo-oracao";
import { BotaoExcluirCadastro } from "@/components/admin/BotaoExcluirCadastro";
import type { Member } from "@/lib/types";

export const revalidate = 0;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export default async function AdminMembrosPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("members")
    .select("id, name, email, grupo_oracao_status, created_at, cpf, telefone")
    .order("created_at", { ascending: false });

  const members = (data ?? []) as (Member & {
    created_at: string;
    cpf: string | null;
    telefone: string | null;
  })[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl">Cadastros ({members.length})</h1>
        <p className="mt-2 text-muted-foreground">
          Todas as contas. Elas são liberadas na hora; use o bloqueio para tirar alguém da área de
          Grupo de Oração.
        </p>
      </div>

      <div className="space-y-3">
        {members.length === 0 && <p className="text-sm text-muted-foreground">Nenhum cadastro.</p>}
        {members.map((m) => {
          const bloqueado = m.grupo_oracao_status === "rejected";
          return (
            <div key={m.id} className="grid gap-3 border border-border p-4 sm:grid-cols-[1.5fr_auto_auto]">
              <div>
                <p className="text-sm">{m.name}</p>
                <p className="text-sm text-muted-foreground">{m.email}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {m.cpf ?? "CPF não informado"} · {m.telefone ?? "telefone não informado"}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                {formatDate(m.created_at)}
                {bloqueado && " · bloqueado"}
              </p>
              <div className="flex flex-col gap-2">
                <form action={setMemberStatus.bind(null, m.id, bloqueado ? "approved" : "rejected")}>
                  <button className="w-full border border-border px-3 py-1.5 text-xs label-caps text-muted-foreground hover:border-accent">
                    {bloqueado ? "Desbloquear" : "Bloquear"}
                  </button>
                </form>
                <BotaoExcluirCadastro nome={m.name} action={deleteMember.bind(null, m.id)} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
