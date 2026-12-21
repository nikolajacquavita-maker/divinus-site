import { cache } from "react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { UF_PATHS } from "@/lib/brazil-map-data";
import { getIgrejasByCidade } from "@/lib/igrejas-data";
import { CidadeNome } from "@/components/CidadeNome";
import { IgrejaLista } from "@/components/IgrejaLista";
import { IgrejasMapa } from "@/components/IgrejasMapa";
import { IgrejasCadastradas } from "@/components/perfil/IgrejasCadastradas";
import { listarIgrejasDaUf } from "@/lib/perfis-data";
import { slugCidade } from "@/lib/slug";

export const revalidate = 0;

function prettify(slug: string) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

// Só a cidade-piloto tem igrejas no mapa; as demais só têm as cadastradas por líderes.
// Lê uma vez por visita (a página e os metadados usam o mesmo resultado).
const carregar = cache(async (uf: string, municipio: string) => {
  const igrejas = getIgrejasByCidade(uf, municipio);
  const cadastradas = (await listarIgrejasDaUf(uf)).filter((i) => slugCidade(i.cidade) === municipio);
  return { igrejas, cadastradas };
});

// Endereço válido: estado que existe e slug em minúsculas (sem acento ou símbolo).
function enderecoValido(uf: string, municipio: string) {
  return UF_PATHS.some((s) => s.uf === uf.toUpperCase()) && /^[a-z0-9-]+$/i.test(municipio);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ uf: string; municipio: string }>;
}): Promise<Metadata> {
  const { uf: ufParam, municipio: municipioParam } = await params;
  if (!enderecoValido(ufParam, municipioParam)) return { title: "Página não encontrada | Divinus" };

  const uf = ufParam.toLowerCase();
  const municipio = municipioParam.toLowerCase();
  const { igrejas, cadastradas } = await carregar(uf, municipio);
  return {
    title: `Igrejas em ${prettify(municipio)} | Divinus`,
    // Cidade sem nenhuma igreja ainda: a página abre, mas não deve entrar no Google (evita "soft 404").
    ...(!igrejas && cadastradas.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function IgrejasMunicipioPage({
  params,
}: {
  params: Promise<{ uf: string; municipio: string }>;
}) {
  const { uf: ufParam, municipio: municipioParam } = await params;
  if (!enderecoValido(ufParam, municipioParam)) notFound();

  // Um único endereço por página: variações de maiúscula vão para a versão em minúsculas.
  const uf = ufParam.toLowerCase();
  const municipio = municipioParam.toLowerCase();
  if (uf !== ufParam || municipio !== municipioParam) permanentRedirect(`/igrejas/${uf}/${municipio}`);

  const { igrejas, cadastradas } = await carregar(uf, municipio);

  return (
    <div className="mx-auto max-w-5xl px-6 py-14 sm:py-20">
      <Link
        href={`/igrejas/${uf}`}
        className="text-xs label-caps text-muted-foreground hover:text-accent"
      >
        ← Voltar pro mapa
      </Link>

      <p className="mt-8 text-xs label-caps text-muted-foreground">Encontre uma igreja</p>
      <h1 className="font-display mt-2 text-3xl sm:text-4xl">
        <CidadeNome uf={uf} slug={municipio} fallback={prettify(municipio)} />
      </h1>

      <IgrejasCadastradas igrejas={cadastradas} />

      {igrejas ? (
        <>
          <p className="mt-4 text-sm text-muted-foreground">
            Igrejas católicas, evangélicas e espíritas cadastradas nessa cidade.
            Clique num ponto do mapa pra ver o endereço e abrir no Google Maps.
          </p>
          <div className="mt-8">
            <IgrejasMapa igrejas={igrejas} />
          </div>
          <div className="mt-8">
            <IgrejaLista igrejas={igrejas} />
          </div>
        </>
      ) : cadastradas.length > 0 ? null : (
        <p className="mt-6 text-muted-foreground">
          Ainda não temos igrejas cadastradas nessa cidade — estamos mapeando o
          Brasil inteiro aos poucos. Volte em breve.
        </p>
      )}
    </div>
  );
}
