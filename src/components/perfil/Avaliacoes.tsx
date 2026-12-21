import Link from "next/link";
import { getCurrentMember } from "@/lib/members-data";
import { getAvaliacoes, getMinhaAvaliacao, listarMeusPerfis } from "@/lib/perfis-data";
import { Estrelas } from "./Estrelas";
import { FormAvaliacao } from "./FormAvaliacao";
import { apagarAvaliacaoAcao } from "./acoes-avaliacao";

export function dataCurta(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
}

const STATUS_MINHA = {
  pending: "Aguardando aprovação. Ela ainda não aparece no perfil.",
  approved: "Publicada no perfil.",
  rejected: "Não aprovada. Você pode editar e enviar de novo.",
};

export async function Avaliacoes({ perfilId, caminho }: { perfilId: string; caminho: string }) {
  const [avaliacoes, member] = await Promise.all([getAvaliacoes(perfilId), getCurrentMember()]);
  const proximo = encodeURIComponent(caminho);

  let ehDono = false;
  let minha = null;
  if (member && member.cadastro_completo !== false) {
    const [meus, minhaAv] = await Promise.all([listarMeusPerfis(member.id), getMinhaAvaliacao(member.id, perfilId)]);
    ehDono = meus.some((p) => p.id === perfilId);
    minha = minhaAv;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 pb-14 sm:pb-20">
      <section className="border-t border-border py-8">
        <h2 className="text-xs label-caps text-muted-foreground">Avaliações</h2>

        {avaliacoes.total > 0 ? (
          <p className="mt-4 flex items-center gap-3">
            <span className="font-display text-3xl">{avaliacoes.media.toFixed(1).replace(".", ",")}</span>
            <Estrelas nota={avaliacoes.media} className="text-xl" />
            <span className="text-sm text-muted-foreground">
              {avaliacoes.total} {avaliacoes.total === 1 ? "avaliação" : "avaliações"}
            </span>
          </p>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">Ainda não há avaliações.</p>
        )}

        <ul className="mt-6 space-y-6">
          {avaliacoes.itens.map((a) => (
            <li key={a.id}>
              <p className="flex flex-wrap items-center gap-x-3 text-sm">
                <Estrelas nota={a.nota} />
                <span>{a.nome}</span>
                <span className="text-muted-foreground">{dataCurta(a.data)}</span>
              </p>
              <p className="mt-2 whitespace-pre-line text-sm">{a.texto}</p>
              {a.resposta && (
                <div className="mt-3 border-l-2 border-border pl-4">
                  <p className="text-xs label-caps text-accent">Resposta do perfil</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{a.resposta}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-border py-8">
        <h2 className="text-xs label-caps text-muted-foreground">
          {minha ? "Sua avaliação" : "Avaliar"}
        </h2>

        {!member && (
          <p className="mt-4 text-sm">
            <Link href={`/grupo-de-oracao/login?next=${proximo}`} rel="nofollow" className="text-accent hover:underline">
              Entre na sua conta
            </Link>{" "}
            ou{" "}
            <Link href={`/cadastro?next=${proximo}`} className="text-accent hover:underline">
              crie uma
            </Link>{" "}
            para compartilhar a sua experiência.
          </p>
        )}

        {member && member.cadastro_completo === false && (
          <p className="mt-4 text-sm">
            <Link href={`/completar-cadastro?next=${proximo}`} className="text-accent hover:underline">
              Complete o seu cadastro
            </Link>{" "}
            para poder avaliar.
          </p>
        )}

        {ehDono && <p className="mt-4 text-sm text-muted-foreground">Você não pode avaliar o seu próprio perfil.</p>}

        {member && member.cadastro_completo !== false && !ehDono && (
          <>
            {minha && <p className="mt-4 text-sm text-muted-foreground">{STATUS_MINHA[minha.status]}</p>}
            <FormAvaliacao
              key={`${minha?.id ?? "nova"}-${minha?.nota}-${minha?.texto.length}`}
              perfilId={perfilId}
              notaInicial={minha?.nota}
              textoInicial={minha?.texto}
            />
            {minha && (
              <form action={apagarAvaliacaoAcao.bind(null, perfilId)} className="mt-4">
                <button className="text-xs label-caps text-muted-foreground hover:text-red-400">
                  Apagar minha avaliação
                </button>
              </form>
            )}
            <p className="mt-4 text-xs text-muted-foreground">
              Seu nome aparece de forma resumida (ex.: Maria S.). Toda avaliação é revisada antes de ser publicada.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
