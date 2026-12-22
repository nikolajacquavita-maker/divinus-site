import Link from "next/link";
import type { Metadata } from "next";
import { buscarPerfis } from "@/lib/perfis-data";
import { buscarIgrejasDoMapa } from "@/lib/igrejas-data";
import { DENOMINACAO_LABEL } from "@/lib/types";
import { UF_PATHS } from "@/lib/brazil-map-data";
import { rotuloTradicao } from "@/components/perfil/PaginaPerfil";
import { CAMPO, ROTULO } from "@/components/cadastro/estilos";

export const metadata: Metadata = {
  title: "Buscar igrejas, pastores e eventos | Divinus",
};

export const revalidate = 0;

type Props = { searchParams: Promise<{ q?: string; uf?: string; tipo?: string; tradicao?: string }> };

const UFS = new Set(UF_PATHS.map((u) => u.uf));
const TIPOS = ["igreja", "lider"];
const TRADICOES = ["catolica", "evangelica", "espirita", "outra"];

export default async function BuscarPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  const uf = UFS.has((params.uf ?? "").toUpperCase()) ? (params.uf as string).toUpperCase() : "";
  const tipo = TIPOS.includes(params.tipo ?? "") ? (params.tipo as string) : "";
  const tradicao = TRADICOES.includes(params.tradicao ?? "") ? (params.tradicao as string) : "";
  const buscou = !!(q || uf || tipo || tradicao);

  const resultados = buscou ? await buscarPerfis(q, uf, tradicao, tipo) : [];
  // Igrejas do mapa que ainda não têm perfil próprio (ex.: Araçatuba).
  const doMapa = buscou ? buscarIgrejasDoMapa(q, uf, tradicao, tipo) : [];
  const total = resultados.length + doMapa.length;

  return (
    <div className="mx-auto max-w-3xl px-6 py-14 sm:py-20">
      <p className="text-xs label-caps text-accent">Buscar</p>
      <h1 className="font-display mt-2 text-3xl sm:text-4xl">Igrejas, pastores e eventos</h1>

      <form action="/buscar" className="mt-8 space-y-5">
        <div>
          <label htmlFor="q" className={ROTULO}>
            O que você procura?
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            maxLength={80}
            placeholder="Nome, cidade, retiro, jovens, terço..."
            className={CAMPO}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="uf" className={ROTULO}>
              Estado
            </label>
            <select id="uf" name="uf" defaultValue={uf} className={CAMPO}>
              <option value="">Todos</option>
              {UF_PATHS.map((u) => (
                <option key={u.uf} value={u.uf}>
                  {u.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tipo" className={ROTULO}>
              Tipo
            </label>
            <select id="tipo" name="tipo" defaultValue={tipo} className={CAMPO}>
              <option value="">Igrejas e pastores</option>
              <option value="igreja">Só igrejas</option>
              <option value="lider">Só pastores e padres</option>
            </select>
          </div>
          <div>
            <label htmlFor="tradicao" className={ROTULO}>
              Tradição
            </label>
            <select id="tradicao" name="tradicao" defaultValue={tradicao} className={CAMPO}>
              <option value="">Todas</option>
              <option value="catolica">Católica</option>
              <option value="evangelica">Evangélica</option>
              <option value="espirita">Espírita</option>
              <option value="outra">Outra</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="w-full border border-accent bg-accent py-3 text-xs label-caps text-accent-foreground hover:opacity-90"
        >
          Buscar
        </button>
      </form>

      {buscou && (
        <section className="mt-10">
          <h2 className="text-xs label-caps text-muted-foreground">
            {total === 0
              ? "Nenhum resultado"
              : `${total}${resultados.length === 60 ? "+" : ""} ${total === 1 ? "resultado" : "resultados"}`}
          </h2>
          {total === 0 && (
            <p className="mt-4 text-sm text-muted-foreground">
              Tente outras palavras ou tire algum filtro. Só aparecem perfis já publicados na Divinus.
            </p>
          )}
          <ul className="mt-4 space-y-3">
            {resultados.map((r) => (
              <li key={r.id}>
                <Link href={`/${r.tipo}/${r.id}`} className="flex gap-4 border border-border p-4 hover:border-accent">
                  {r.foto_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={r.foto_url}
                      alt=""
                      className={`h-14 w-14 shrink-0 object-cover ${r.tipo === "lider" ? "rounded-full" : ""}`}
                    />
                  )}
                  <div>
                    <p className="text-xs label-caps text-accent">
                      {r.tipo === "igreja" ? (rotuloTradicao(r.tradicao) ?? "Igreja") : (r.funcao ?? "Líder")} ·{" "}
                      {r.cidade}/{r.uf}
                    </p>
                    <p className="font-display mt-1 text-lg">{r.nome}</p>
                    {r.encontrado_em && (
                      <p className="mt-1 text-sm text-muted-foreground">Encontrado em: {r.encontrado_em}</p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
            {doMapa.map((r) => (
              <li key={`${r.href}-${r.nome}`}>
                <Link href={r.href} className="block border border-border p-4 hover:border-accent">
                  <p className="text-xs label-caps text-accent">
                    {DENOMINACAO_LABEL[r.denominacao]} · {r.cidade}/{r.uf}
                  </p>
                  <p className="font-display mt-1 text-lg">{r.nome}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{r.endereco}</p>
                  {r.telefone && <p className="mt-1 text-sm text-muted-foreground">{r.telefone}</p>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
