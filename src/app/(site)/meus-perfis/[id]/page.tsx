import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentMember } from "@/lib/members-data";
import { getAvaliacoes, getPerfilParaEditar, listarIgrejasAprovadas } from "@/lib/perfis-data";
import { FormularioCadastro } from "@/components/cadastro/FormularioCadastro";
import { LocalCampos } from "@/components/cadastro/LocalCampos";
import { EnviarFoto } from "@/components/perfil/EnviarFoto";
import { formatarData } from "@/components/perfil/PaginaPerfil";
import { dataCurta } from "@/components/perfil/Avaliacoes";
import { Estrelas } from "@/components/perfil/Estrelas";
import { FormResposta } from "@/components/perfil/FormResposta";
import { BOTAO, CAMPO, ROTULO } from "@/components/cadastro/estilos";
import type { ItemPerfilTipo } from "@/lib/types";
import { adicionarItem, enviarFoto, removerItem, responder, salvarPerfil } from "../actions";

export const metadata: Metadata = {
  title: "Editar perfil | Divinus",
  robots: { index: false },
};

export const revalidate = 0;

const BLOCOS: { tipo: ItemPerfilTipo; titulo: string; novo: string }[] = [
  { tipo: "evento", titulo: "Eventos", novo: "Adicionar evento" },
  { tipo: "ministerio", titulo: "Ministérios", novo: "Adicionar ministério" },
  { tipo: "curso", titulo: "Cursos", novo: "Adicionar curso" },
];

const VINCULO = { pending: "aguardando você", confirmed: "confirmado", rejected: "recusado" };

function Campo({ nome, rotulo, valor, ...props }: { nome: string; rotulo: string; valor: string | null } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className={ROTULO}>{rotulo}</label>
      <input name={nome} defaultValue={valor ?? ""} className={CAMPO} {...props} />
    </div>
  );
}

function Area({ nome, rotulo, valor, required }: { nome: string; rotulo: string; valor: string | null; required?: boolean }) {
  return (
    <div>
      <label className={ROTULO}>{rotulo}</label>
      <textarea name={nome} rows={4} required={required} defaultValue={valor ?? ""} className={CAMPO} />
    </div>
  );
}

export default async function EditarPerfilPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const member = await getCurrentMember();
  if (!member) redirect(`/grupo-de-oracao/login?next=${encodeURIComponent(`/meus-perfis/${id}`)}`);

  const perfil = await getPerfilParaEditar(member.id, id);
  if (!perfil) notFound();

  const igreja = perfil.tipo === "igreja";
  const igrejas = igreja ? [] : await listarIgrejasAprovadas();
  const avaliacoes = await getAvaliacoes(perfil.id);

  return (
    <div className="mx-auto max-w-xl px-6 py-14 sm:py-20">
      <Link href="/meus-perfis" className="text-xs label-caps text-muted-foreground hover:text-accent">
        ← Meus perfis
      </Link>
      <h1 className="font-display mt-8 text-3xl">{perfil.nome}</h1>

      {perfil.status === "approved" ? (
        <Link href={`/${perfil.tipo}/${perfil.id}`} className="mt-3 inline-block text-sm text-accent hover:underline">
          Ver minha página →
        </Link>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          {perfil.status === "pending"
            ? "Aguardando aprovação. Você já pode montar o perfil; ele aparece no site depois de aprovado."
            : "Este perfil não foi aprovado e não aparece no site."}
        </p>
      )}

      <section className="mt-10 space-y-6">
        <EnviarFoto
          rotulo={igreja ? "Logo ou foto da igreja" : "Sua foto"}
          atual={perfil.foto_url}
          ladoMaximo={600}
          action={enviarFoto.bind(null, perfil.id, "foto")}
        />
        <EnviarFoto
          rotulo="Imagem de capa"
          atual={perfil.capa_url}
          ladoMaximo={1600}
          action={enviarFoto.bind(null, perfil.id, "capa")}
        />
      </section>

      <FormularioCadastro action={salvarPerfil.bind(null, perfil.id)} botao="Salvar alterações">
        <Campo nome="nome" rotulo="Nome no perfil" valor={perfil.nome} required />
        {igreja ? (
          <div>
            <label className={ROTULO}>Tradição</label>
            <select name="tradicao" defaultValue={perfil.tradicao ?? "outra"} className={CAMPO}>
              <option value="catolica">Católica</option>
              <option value="evangelica">Evangélica</option>
              <option value="espirita">Espírita</option>
              <option value="outra">Outra</option>
            </select>
          </div>
        ) : (
          <>
            <Campo nome="funcao" rotulo="Função" valor={perfil.funcao} />
            <div>
              <label className={ROTULO}>Igreja que você representa</label>
              <select name="igreja_id" defaultValue={perfil.igreja_id ?? ""} className={CAMPO}>
                <option value="">Minha igreja ainda não está na lista</option>
                {igrejas.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.nome} — {i.cidade}/{i.uf}
                  </option>
                ))}
              </select>
              {perfil.igreja_id && perfil.vinculo_status !== "confirmed" && (
                <p className="mt-1 text-xs text-muted-foreground">
                  A igreja precisa confirmar o vínculo para você aparecer na página dela.
                </p>
              )}
            </div>
            <Campo nome="igreja_nome" rotulo="Nome da igreja (se não estiver na lista)" valor={perfil.igreja_nome_informado} />
          </>
        )}
        <LocalCampos ufInicial={perfil.uf} cidadeInicial={perfil.cidade} />
        <Area nome="resumo" rotulo="Sobre" valor={perfil.resumo} required />
        {igreja ? (
          <>
            <Campo nome="endereco" rotulo="Endereço" valor={perfil.endereco} />
            <Area nome="horarios" rotulo="Horários de culto ou missa" valor={perfil.horarios} />
          </>
        ) : (
          <Area nome="formacao" rotulo="Formação e caminhada" valor={perfil.formacao} />
        )}
        <p className="border-t border-border pt-5 text-xs text-muted-foreground">
          O contato abaixo aparece para qualquer visitante.
        </p>
        <Campo nome="contato_telefone" rotulo="Telefone de contato" valor={perfil.contato_telefone} type="tel" />
        <Campo nome="instagram" rotulo="Instagram" valor={perfil.instagram} placeholder="nome de usuário" />
        <Campo nome="site" rotulo="Site" valor={perfil.site} placeholder="https://" />
      </FormularioCadastro>

      {perfil.pedidos_vinculo.length > 0 && (
        <section className="mt-12 border-t border-border pt-8">
          <h2 className="font-display text-xl">Quem diz representar esta igreja</h2>
          <ul className="mt-4 space-y-3">
            {perfil.pedidos_vinculo.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border border-border p-3">
                <p className="text-sm">
                  {p.nome}
                  <span className="text-muted-foreground">
                    {p.funcao ? ` · ${p.funcao}` : ""} · {VINCULO[p.vinculo_status]}
                  </span>
                </p>
                <div className="flex gap-2">
                  {p.vinculo_status !== "confirmed" && (
                    <form action={responder.bind(null, p.id, "confirmed")}>
                      <button className="border border-accent px-3 py-1.5 text-xs label-caps text-accent">Confirmar</button>
                    </form>
                  )}
                  {p.vinculo_status !== "rejected" && (
                    <form action={responder.bind(null, p.id, "rejected")}>
                      <button className="border border-border px-3 py-1.5 text-xs label-caps text-muted-foreground">
                        Recusar
                      </button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {BLOCOS.map(({ tipo, titulo, novo }) => (
        <section key={tipo} className="mt-12 border-t border-border pt-8">
          <h2 className="font-display text-xl">{titulo}</h2>
          <ul className="mt-4 space-y-3">
            {perfil.itens
              .filter((i) => i.tipo === tipo)
              .map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-3 border border-border p-3">
                  <div>
                    <p className="text-sm">{item.titulo}</p>
                    <p className="text-xs text-muted-foreground">
                      {[item.data && formatarData(item.data), item.horario, item.local].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <form action={removerItem.bind(null, item.id)}>
                    <button className="text-xs label-caps text-muted-foreground hover:text-red-400">Remover</button>
                  </form>
                </li>
              ))}
          </ul>

          <details className="mt-4">
            <summary className="cursor-pointer text-xs label-caps text-accent">{novo}</summary>
            <form action={adicionarItem.bind(null, perfil.id)} className="mt-4 space-y-4">
              <input type="hidden" name="tipo" value={tipo} />
              <Campo nome="titulo" rotulo="Título" valor={null} required />
              {tipo === "evento" && (
                <>
                  <Campo nome="data" rotulo="Data" valor={null} type="date" />
                  <Campo nome="local" rotulo="Local" valor={null} />
                </>
              )}
              <Campo nome="horario" rotulo={tipo === "evento" ? "Horário" : "Quando acontece"} valor={null} />
              <Area nome="descricao" rotulo="Descrição" valor={null} />
              <button type="submit" className={BOTAO}>
                Adicionar
              </button>
            </form>
          </details>
        </section>
      ))}
      {perfil.status === "approved" && (
        <section className="mt-12 border-t border-border pt-8">
          <h2 className="font-display text-xl">Avaliações</h2>
          {avaliacoes.itens.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Ainda não há avaliações publicadas.</p>
          ) : (
            <ul className="mt-4 space-y-6">
              {avaliacoes.itens.map((a) => (
                <li key={a.id} className="border border-border p-4">
                  <p className="flex flex-wrap items-center gap-x-3 text-sm">
                    <Estrelas nota={a.nota} />
                    <span>{a.nome}</span>
                    <span className="text-muted-foreground">{dataCurta(a.data)}</span>
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm">{a.texto}</p>
                  <FormResposta avaliacaoId={a.id} respostaAtual={a.resposta} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
