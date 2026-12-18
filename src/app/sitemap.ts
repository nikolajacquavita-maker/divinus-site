import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { cacheCurto } from "@/lib/cache-curto";
import { getActiveFeelings, getActiveProducts, getHeroSlugs, getVisibleUniverses } from "@/lib/data";
import { UF_PATHS } from "@/lib/brazil-map-data";
import { ESTADOS_DISPONIVEIS, LANCAMENTOS } from "@/lib/estados-data";
import { createMemberDbClient } from "@/lib/supabase/member-db";

// Mapa do site para o Google: só páginas públicas (nada de áreas que exigem login).
export const revalidate = 0;

const PAGINAS_FIXAS = [
  "/",
  "/produtos",
  "/produtos/performance",
  "/sentimentos",
  "/igrejas",
  "/grupo-de-oracao",
  "/leitura-dinamica",
  "/biblia",
  "/quem-somos",
  "/cadastro",
  "/politica-de-privacidade",
];

async function perfisAprovados() {
  return cacheCurto("sitemap-perfis", 600_000, async () => {
    const supabase = await createMemberDbClient();
    const { data } = await supabase.from("perfis").select("id, tipo").eq("status", "approved");
    return (data ?? []) as { id: string; tipo: "igreja" | "lider" }[];
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [produtos, universos, sentimentos, leituras, perfis] = await Promise.all([
    getActiveProducts(),
    getVisibleUniverses(),
    getActiveFeelings(),
    getHeroSlugs(),
    perfisAprovados().catch(() => []),
  ]);

  const caminhos = [
    ...PAGINAS_FIXAS,
    ...produtos.filter((p) => universos.includes(p.universe)).map((p) => `/produtos/${p.slug}`),
    ...Array.from(new Set([...Object.keys(ESTADOS_DISPONIVEIS), ...Object.keys(LANCAMENTOS)])).map(
      (uf) => `/produtos/estados/${uf.toLowerCase()}`,
    ),
    ...sentimentos.map((f) => `/sentimentos/${f.slug}`),
    ...leituras.map((slug) => `/leitura/${slug}`),
    ...UF_PATHS.map(({ uf }) => `/igrejas/${uf.toLowerCase()}`),
    ...perfis.map((p) => `/${p.tipo}/${p.id}`),
  ];

  return caminhos.map((caminho) => ({
    url: `${SITE_URL}${caminho === "/" ? "" : caminho}`,
    changeFrequency: caminho === "/" ? "daily" : "weekly",
    priority: caminho === "/" ? 1 : caminho.split("/").length <= 2 ? 0.8 : 0.6,
  }));
}
