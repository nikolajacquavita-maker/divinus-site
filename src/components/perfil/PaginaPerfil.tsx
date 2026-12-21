import Link from "next/link";
import {
  DENOMINACAO_LABEL,
  type IgrejaDenominacao,
  type ItemPerfil,
  type PerfilPublico,
  type PresencasMap,
} from "@/lib/types";
import { presencaAcao } from "./acoes-social";
import { slugCidade } from "@/lib/slug";

export function formatarData(data: string) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

export function rotuloTradicao(tradicao: string | null) {
  return DENOMINACAO_LABEL[tradicao as IgrejaDenominacao] ?? null;
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border py-8">
      <h2 className="text-xs label-caps text-muted-foreground">{titulo}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export interface PresencaProps {
  mapa: PresencasMap;
  logado: boolean;
  caminho: string;
}

const BTN_PRESENCA = "border px-3 py-1.5 text-xs label-caps";

function Presenca({ itemId, presenca }: { itemId: string; presenca: PresencaProps }) {
  const info = presenca.mapa[itemId] ?? { total: 0, eu_vou: false };
  const texto =
    info.total === 0 ? "Seja o primeiro a confirmar" : `${info.total} ${info.total === 1 ? "pessoa vai" : "pessoas vão"}`;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-3">
      <span className="text-xs text-muted-foreground">{texto}</span>
      {presenca.logado ? (
        <form action={presencaAcao.bind(null, itemId, !info.eu_vou, presenca.caminho)}>
          <button
            className={`${BTN_PRESENCA} ${
              info.eu_vou
                ? "border-border text-muted-foreground hover:border-red-400 hover:text-red-400"
                : "border-accent text-accent hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            {info.eu_vou ? "Cancelar presença" : "Eu vou"}
          </button>
        </form>
      ) : (
        <Link
          href={`/grupo-de-oracao/login?next=${encodeURIComponent(presenca.caminho)}`} rel="nofollow"
          className={`${BTN_PRESENCA} border-border hover:border-accent`}
        >
          Entre para confirmar
        </Link>
      )}
    </div>
  );
}

function Itens({ itens, presenca }: { itens: ItemPerfil[]; presenca?: PresencaProps }) {
  return (
    <ul className="space-y-4">
      {itens.map((item) => (
        <li key={item.id}>
          <p className="font-display text-lg">{item.titulo}</p>
          {(item.data || item.horario || item.local) && (
            <p className="text-xs label-caps text-accent">
              {[item.data && formatarData(item.data), item.horario, item.local].filter(Boolean).join(" · ")}
            </p>
          )}
          {item.descricao && (
            <p className="mt-1 text-sm text-muted-foreground whitespace-pre-line">{item.descricao}</p>
          )}
          {presenca && item.tipo === "evento" && <Presenca itemId={item.id} presenca={presenca} />}
        </li>
      ))}
    </ul>
  );
}

export function PaginaPerfil({
  perfil,
  acoes,
  presenca,
}: {
  perfil: PerfilPublico;
  acoes?: React.ReactNode;
  presenca?: PresencaProps;
}) {
  const igreja = perfil.tipo === "igreja";
  const hoje = new Date().toISOString().slice(0, 10);
  const ministerios = perfil.itens.filter((i) => i.tipo === "ministerio");
  const cursos = perfil.itens.filter((i) => i.tipo === "curso");
  const eventos = perfil.itens.filter((i) => i.tipo === "evento" && (!i.data || i.data >= hoje));
  const linha = igreja ? rotuloTradicao(perfil.tradicao) : perfil.funcao;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:py-14">
      {perfil.capa_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={perfil.capa_url} alt="" className="aspect-[3/1] w-full object-cover" />
      )}

      <header className="flex items-start gap-5 py-8">
        {perfil.foto_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={perfil.foto_url}
            alt={`Foto de ${perfil.nome}`}
            className={`h-24 w-24 shrink-0 object-cover ${igreja ? "" : "rounded-full"}`}
          />
        )}
        <div>
          <p className="text-xs label-caps text-accent">{[linha, "Verificado"].filter(Boolean).join(" · ")}</p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl">{perfil.nome}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            <Link
              href={`/igrejas/${perfil.uf.toLowerCase()}/${slugCidade(perfil.cidade)}`}
              className="hover:text-accent"
            >
              {perfil.cidade}/{perfil.uf}
            </Link>
          </p>
          {perfil.igreja && (
            <p className="mt-1 text-sm">
              <Link href={`/igreja/${perfil.igreja.id}`} className="text-accent hover:underline">
                {perfil.igreja.nome}
              </Link>
            </p>
          )}
          {acoes}
        </div>
      </header>

      <Secao titulo="Sobre">
        <p className="whitespace-pre-line">{perfil.resumo}</p>
      </Secao>

      {perfil.formacao && (
        <Secao titulo="Formação e caminhada">
          <p className="whitespace-pre-line">{perfil.formacao}</p>
        </Secao>
      )}

      {perfil.horarios && (
        <Secao titulo="Cultos e missas">
          <p className="whitespace-pre-line">{perfil.horarios}</p>
        </Secao>
      )}

      {eventos.length > 0 && (
        <Secao titulo="Próximos eventos">
          <Itens itens={eventos} presenca={presenca} />
        </Secao>
      )}

      {ministerios.length > 0 && (
        <Secao titulo="Ministérios">
          <Itens itens={ministerios} />
        </Secao>
      )}

      {cursos.length > 0 && (
        <Secao titulo="Cursos">
          <Itens itens={cursos} />
        </Secao>
      )}

      {perfil.lideres.length > 0 && (
        <Secao titulo="Quem representa">
          <ul className="space-y-3">
            {perfil.lideres.map((l) => (
              <li key={l.id}>
                <Link href={`/lider/${l.id}`} className="flex items-center gap-3 hover:text-accent">
                  {l.foto_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={l.foto_url} alt="" className="h-12 w-12 rounded-full object-cover" />
                  )}
                  <span>
                    {l.nome}
                    {l.funcao && <span className="text-muted-foreground"> · {l.funcao}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Secao>
      )}

      {(perfil.endereco || perfil.contato_telefone || perfil.instagram || perfil.site) && (
        <Secao titulo="Endereço e contato">
          <div className="space-y-2 text-sm">
            {perfil.endereco && (
              <p>
                {perfil.endereco}{" "}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${perfil.endereco}, ${perfil.cidade} - ${perfil.uf}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  Ver no mapa
                </a>
              </p>
            )}
            {perfil.contato_telefone && <p>{perfil.contato_telefone}</p>}
            {perfil.instagram && (
              <p>
                <a
                  href={`https://instagram.com/${perfil.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  @{perfil.instagram}
                </a>
              </p>
            )}
            {perfil.site && /^https?:\/\//i.test(perfil.site) && (
              <p>
                <a
                  href={perfil.site}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="text-accent hover:underline"
                >
                  {perfil.site}
                </a>
              </p>
            )}
          </div>
        </Secao>
      )}
    </div>
  );
}
