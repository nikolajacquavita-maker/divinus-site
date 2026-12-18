import "server-only";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/supabase/env";

/** Parte do endereço público de uma foto que identifica o arquivo dentro do bucket. */
function caminhoNoBucket(url: string | null, bucket: string) {
  const marca = `/object/public/${bucket}/`;
  const i = url?.indexOf(marca) ?? -1;
  return url && i >= 0 ? decodeURIComponent(url.slice(i + marca.length)) : null;
}

/**
 * Apaga de vez a conta de um membro e tudo que depende dela: grupos, perfis de
 * igreja/líder, avaliações, seguidores, presenças e progresso da Bíblia (o banco
 * apaga em cascata) e as fotos guardadas no armazenamento.
 * Só roda no servidor, com a chave de serviço.
 */
export async function excluirContaMembro(memberId: string) {
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!chave) return { error: "Exclusão indisponível no momento." };
  const db = createServiceClient(SUPABASE_URL, chave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1) Fotos: primeiro, enquanto ainda sabemos quais são.
  const [perfis, grupos] = await Promise.all([
    db.from("perfis").select("id").eq("member_id", memberId),
    db.from("prayer_groups").select("foto_url").eq("member_id", memberId),
  ]);
  if (perfis.error || grupos.error) return { error: "Não foi possível excluir agora. Tente de novo." };

  for (const { id } of perfis.data ?? []) {
    const { data: arquivos } = await db.storage.from("perfis-fotos").list(id, { limit: 100 });
    const caminhos = (arquivos ?? []).map((a) => `${id}/${a.name}`);
    if (caminhos.length > 0) await db.storage.from("perfis-fotos").remove(caminhos);
  }
  const fotosGrupos = (grupos.data ?? [])
    .map((g) => caminhoNoBucket(g.foto_url as string | null, "grupo-oracao-fotos"))
    .filter((c): c is string => !!c);
  if (fotosGrupos.length > 0) await db.storage.from("grupo-oracao-fotos").remove(fotosGrupos);

  // 2) A conta (o resto sai junto, em cascata).
  const { data, error } = await db.from("members").delete().eq("id", memberId).select("id");
  if (error || !data?.length) return { error: "Não foi possível excluir agora. Tente de novo." };
  return { error: null };
}
