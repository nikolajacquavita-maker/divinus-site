import { createClient } from "@/lib/supabase/server";
import { deleteAvaliacao, removerRespostaAvaliacao, setAvaliacaoStatus } from "@/app/admin/actions-perfis";
import { Estrelas } from "@/components/perfil/Estrelas";

export const revalidate = 0;

type Row = {
  id: string;
  perfil_id: string;
  nota: number;
  texto: string;
  status: "pending" | "approved" | "rejected";
  resposta: string | null;
  created_at: string;
  members: { name: string; email: string } | null;
  perfis: { nome: string; tipo: "igreja" | "lider"; cidade: string; uf: string } | null;
};

const STATUS = { pending: "Pendente", approved: "Aprovada", rejected: "Rejeitada" };
const BTN = "border px-3 py-1.5 text-xs label-caps";

function AvaliacaoCard({ a }: { a: Row }) {
  return (
    <div className="grid gap-4 border border-border p-4 sm:grid-cols-[1fr_auto]">
      <div className="space-y-1">
        <p className="text-xs label-caps text-muted-foreground">
          {STATUS[a.status]} · {new Date(a.created_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}
        </p>
        <p className="font-display text-xl">
          {a.perfis?.nome ?? "Perfil removido"}{" "}
          {a.perfis && (
            <span className="text-sm text-muted-foreground">
              ({a.perfis.tipo === "igreja" ? "Igreja" : "Líder"} · {a.perfis.cidade}/{a.perfis.uf})
            </span>
          )}
        </p>
        <Estrelas nota={a.nota} />
        <p className="whitespace-pre-line text-sm">{a.texto}</p>
        {a.resposta && (
          <p className="border-l-2 border-border pl-3 text-sm text-muted-foreground whitespace-pre-line">
            Resposta do perfil: {a.resposta}
          </p>
        )}
        {a.members && (
          <p className="pt-2 text-xs text-muted-foreground">
            Enviada por {a.members.name} · {a.members.email}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        {a.status !== "approved" && (
          <form action={setAvaliacaoStatus.bind(null, a.id, "approved")}>
            <button className={`${BTN} w-full border-accent text-accent hover:bg-accent hover:text-accent-foreground`}>
              Aprovar
            </button>
          </form>
        )}
        {a.status !== "rejected" && (
          <form action={setAvaliacaoStatus.bind(null, a.id, "rejected")}>
            <button className={`${BTN} w-full border-border text-muted-foreground hover:border-red-400 hover:text-red-400`}>
              Rejeitar
            </button>
          </form>
        )}
        {a.resposta && (
          <form action={removerRespostaAvaliacao.bind(null, a.id)}>
            <button className={`${BTN} w-full border-border text-muted-foreground hover:border-red-400 hover:text-red-400`}>
              Remover resposta
            </button>
          </form>
        )}
        <form action={deleteAvaliacao.bind(null, a.id)}>
          <button className={`${BTN} w-full border-border text-muted-foreground hover:border-red-400 hover:text-red-400`}>
            Excluir
          </button>
        </form>
      </div>
    </div>
  );
}

export default async function AdminAvaliacoesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("perfil_avaliacoes")
    .select("*, members(name, email), perfis(nome, tipo, cidade, uf)")
    .order("created_at", { ascending: false });

  const avaliacoes = (data ?? []) as Row[];
  const pendentes = avaliacoes.filter((a) => a.status === "pending");
  const demais = avaliacoes.filter((a) => a.status !== "pending");

  return (
    <div className="space-y-16">
      <div>
        <h1 className="font-display text-3xl">Avaliações</h1>
        <p className="mt-2 text-muted-foreground">
          Só aparecem no perfil depois que você aprova. Quem edita uma avaliação volta para a fila.
        </p>
      </div>
      {[
        { titulo: `Pendentes (${pendentes.length})`, lista: pendentes },
        { titulo: "Revisadas", lista: demais },
      ].map(({ titulo, lista }) => (
        <section key={titulo}>
          <h2 className="text-xs label-caps text-muted-foreground">{titulo}</h2>
          <div className="mt-4 space-y-4">
            {lista.length === 0 && <p className="text-sm text-muted-foreground">Nada por aqui.</p>}
            {lista.map((a) => (
              <AvaliacaoCard key={a.id} a={a} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
